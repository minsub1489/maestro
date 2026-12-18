function plan(ids,rounds){
 if(!Number.isInteger(rounds)||rounds<1||ids.length*rounds>8||!ids.length)throw Error('최대 8회까지 발언할 수 있습니다.')
 return Array.from({length:rounds},()=>ids).flat()
}
if(typeof module!=='undefined')module.exports={plan}
