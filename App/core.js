function plan(ids,rounds){
 if(!Number.isInteger(rounds)||rounds<1||ids.length*rounds>8||!ids.length)throw Error('최대 8회까지 발언할 수 있습니다.')
 return Array.from({length:rounds},()=>ids).flat()
}
function stats(rooms,count,week){
 const from=new Date(); from.setHours(0,0,0,0)
 if(week)from.setDate(from.getDate()-6)
 const rows=Array.from({length:count},()=>[0,null])
 for(const room of rooms)for(const [id,,time,tokens] of room.messages){
  if(id<0||time<from)continue
  rows[id][0]++
  if(Number.isFinite(tokens))rows[id][1]=(rows[id][1]??0)+tokens
 }
 return rows
}
if(typeof module!=='undefined')module.exports={plan,stats}
