import Cocoa
import UniformTypeIdentifiers
import WebKit

final class Host: NSObject, NSApplicationDelegate, WKScriptMessageHandlerWithReply, WKNavigationDelegate {
    var window: NSWindow!
    var web: WKWebView!
    let worker = Process(), input = Pipe(), output = Pipe()
    var pending = [Int:(Any?, String?)->Void]()
    let writer = DispatchQueue(label:"maestro.writer")
    var seq = 0
    var buffer = Data()
    private let folderKey = "minutesVault"
    private func savedFolder() -> URL? {
        guard let url = UserDefaults.standard.url(forKey:folderKey),
              let flags = try? url.resourceValues(forKeys:[.isDirectoryKey,.isSymbolicLinkKey]),
              flags.isDirectory == true, flags.isSymbolicLink != true else {return nil}
        return url
    }
    @objc private func preferences() {
        let alert = NSAlert()
        let selected = UserDefaults.standard.url(forKey:folderKey)
        alert.messageText = "Obsidian 연동"
        alert.informativeText = "선택한 보관함 폴더를 회의록의 기본 저장 위치로 사용합니다. 기존 노트는 읽지 않습니다.\n\n" + (selected?.path ?? "연결 안 됨")
        alert.addButton(withTitle:selected == nil ? "보관함 선택…" : "폴더 변경…")
        alert.addButton(withTitle:"닫기")
        if selected != nil {alert.addButton(withTitle:"연결 해제")}
        switch alert.runModal() {
        case .alertFirstButtonReturn:
            let picker = NSOpenPanel()
            picker.canChooseDirectories = true
            picker.canChooseFiles = false
            picker.prompt = "연결"
            picker.directoryURL = savedFolder()
            if picker.runModal() == .OK,let url = picker.url {
                UserDefaults.standard.set(url.resolvingSymlinksInPath(),forKey:folderKey)
            }
        case .alertThirdButtonReturn:
            UserDefaults.standard.removeObject(forKey:folderKey)
        default: break
        }
    }
    func applicationDidFinishLaunching(_ note: Notification) {
        let resources = Bundle.main.resourceURL!
        let smoke = CommandLine.arguments.contains("--self-check")
        if !smoke, let id=Bundle.main.bundleIdentifier, let previous=NSRunningApplication.runningApplications(withBundleIdentifier:id).first(where:{$0.processIdentifier != ProcessInfo.processInfo.processIdentifier}) {
            previous.activate(options:[])
            NSApp.terminate(nil)
            return
        }
        let db = smoke ? FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString) : FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Library/Application Support/MAESTRO")
        let menu = NSMenu()
        let app = menu.addItem(withTitle:"ROUNDTABLE",action:nil,keyEquivalent:"")
        app.submenu = NSMenu()
        app.submenu!.addItem(withTitle:"설정…",action:#selector(preferences),keyEquivalent:",").target = self
        app.submenu!.addItem(.separator())
        app.submenu!.addItem(withTitle:"종료",action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
        let edit = menu.addItem(withTitle:"편집",action:nil,keyEquivalent:"")
        edit.submenu = NSMenu(title:"편집")
        for (title,cmd,key) in [("실행 취소","undo:","z"),("다시 실행","redo:","Z"),("잘라내기","cut:","x"),("복사","copy:","c"),("붙여넣기","paste:","v"),("전체 선택","selectAll:","a")] {
            edit.submenu!.addItem(withTitle:title,action:Selector(cmd),keyEquivalent:key)
        }
        NSApp.mainMenu = menu
        let node = ["/usr/local/bin/node","/opt/homebrew/bin/node"].first {FileManager.default.isExecutableFile(atPath:$0)}
        worker.executableURL = URL(fileURLWithPath:node ?? "/usr/local/bin/node")
        worker.environment = ["PATH":"/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin","HOME":NSHomeDirectory(),"TMPDIR":NSTemporaryDirectory()]
        worker.arguments = ["--no-warnings",resources.appendingPathComponent("service.cjs").path,db.path]
        worker.standardInput = input
        worker.standardOutput = output
        output.fileHandleForReading.readabilityHandler = { [weak self] handle in
            let data = handle.availableData
            if data.isEmpty {handle.readabilityHandler = nil}
            DispatchQueue.main.async { self?.receive(data) }
        }
        do {try worker.run()} catch {NSAlert(error:error).runModal();NSApp.terminate(nil);return}
        let config = WKWebViewConfiguration()
        config.userContentController.addScriptMessageHandler(self,contentWorld:.page,name:"native")
        web = WKWebView(frame:.zero,configuration:config)
        web.navigationDelegate = self
        window = NSWindow(contentRect:NSRect(x:0,y:0,width:1320,height:840),styleMask:[.titled,.closable,.miniaturizable,.resizable],backing:.buffered,defer:false)
        window.title = "ROUNDTABLE"
        window.minSize = NSSize(width:800,height:570)
        window.appearance = NSAppearance(named:.darkAqua)
        window.contentView = web
        window.center()
        window.setFrameAutosaveName("Roundtable")
        if !smoke {
            window.makeKeyAndOrderFront(nil)
            NSApp.activate(ignoringOtherApps:true)
        } else {
            window.orderBack(nil)
            DispatchQueue.main.asyncAfter(deadline:.now()+3){
                self.web.evaluateJavaScript("""
                (()=>{if(!document.querySelector('#start'))return document.body.innerText.slice(0,180);
                if(!Array.from(document.images).every(i=>i.naturalWidth>0))return 'Missing icon';
                document.querySelector('#input').value='test';
                document.querySelector('#input').dispatchEvent(new Event('input'));
                document.querySelector('#send').click();
                return document.querySelector('article p').textContent})()
                """){ value,error in
                    print("WebKit",value ?? "empty",error as Any)
                    self.web.callAsyncJavaScript("return JSON.parse((await window.webkit.messageHandlers.native.postMessage({op:'init'})).value).rooms[0].messages[0][1]",arguments:[:],in:nil,in:.page){ result in
                        let ok = (try? result.get() as? String) == "test"
                        print("SQLite",ok,result)
                        try? self.input.fileHandleForWriting.close()
                        try? FileManager.default.removeItem(at:db)
                        exit(ok ? 0 : 1)
                    }
                }
            }
            DispatchQueue.main.asyncAfter(deadline:.now()+12){exit(2)}
        }
        web.loadFileURL(resources.appendingPathComponent("index.html"),allowingReadAccessTo:resources)
    }
    func webView(_ webView:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping(WKNavigationActionPolicy)->Void){
        decisionHandler(action.request.url?.isFileURL == true && action.request.url?.path == Bundle.main.resourceURL?.appendingPathComponent("index.html").path ? .allow : .cancel)
    }
    func receive(_ data:Data){
        if data.isEmpty {
            for callback in pending.values {callback(nil,"로컬 서비스 종료")}
            pending.removeAll()
            return
        }
        buffer.append(data)
        while let end = buffer.firstIndex(of:10){
            let line = buffer.prefix(upTo:end)
            buffer.removeSubrange(...end)
            if let msg = try? JSONSerialization.jsonObject(with:line) as? [String:Any],let id = msg["id"] as? Int {
                pending.removeValue(forKey:id)?(msg["result"],msg["error"] as? String)
            }
        }
    }
    func userContentController(_ controller:WKUserContentController,didReceive message:WKScriptMessage,replyHandler:@escaping(Any?,String?)->Void){
        guard message.frameInfo.isMainFrame, var msg = message.body as? [String:Any],let op = msg["op"] as? String, worker.isRunning else {replyHandler(nil,"서비스 연결 실패");return}
        if op=="handoff" || op=="copy" {
            guard let args = msg["args"] as? [String:Any],let text = args["text"] as? String else {replyHandler(nil,"내용을 확인하세요.");return}
            let board = NSPasteboard.general
            board.clearContents()
            board.setString(text,forType:.string)
            if op=="copy" {replyHandler(true,nil);return}
            let targets = [2:"/Applications/ChatGPT.app",3:"/Applications/Muse.app",4:"/Applications/Pickle.app",5:"/Applications/Gemini.app"]
            guard let id=args["id"] as? Int,let path=targets[id] else {replyHandler(nil,"연결된 앱이 없습니다.");return}
            NSWorkspace.shared.openApplication(at:URL(fileURLWithPath:path),configuration:NSWorkspace.OpenConfiguration()){ app,_ in
                DispatchQueue.main.async {replyHandler(app != nil,nil)}
            }
            return
        }
        if op=="export" {
            guard let args=msg["args"] as? [String:Any], let text=args["body"] as? String else {replyHandler(nil,"회의록이 없습니다.");return}
            let panel=NSSavePanel()
            panel.title="회의록 저장"
            panel.directoryURL = savedFolder() ?? FileManager.default.urls(for:.documentDirectory,in:.userDomainMask).first
            let date = DateFormatter()
            date.dateFormat = "yyyy-MM-dd HHmm"
            panel.nameFieldStringValue="회의록 " + date.string(from:Date()) + ".md"
            panel.allowedContentTypes=[UTType(filenameExtension:"md") ?? .plainText]
            panel.canCreateDirectories=true
            guard panel.runModal() == .OK, let url=panel.url else {replyHandler(false,nil);return}
            do {
                try text.write(to:url,atomically:true,encoding:.utf8)
                replyHandler(true,nil)
            } catch {replyHandler(nil,error.localizedDescription)}
            return
        }
        seq += 1
        msg["id"] = seq
        do {
            let data = try JSONSerialization.data(withJSONObject:msg) + Data([10])
            pending[seq] = replyHandler
            let handle = input.fileHandleForWriting
            writer.async { try? handle.write(contentsOf:data) }
        }catch{ replyHandler(nil,error.localizedDescription) }
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool {true}
    func applicationWillTerminate(_ notification:Notification){try? input.fileHandleForWriting.close()}
}
let host = Host()
let app = NSApplication.shared
app.setActivationPolicy(.regular)
app.delegate = host
app.run()
