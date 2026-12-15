// Only ignore casing and spacing. Keep quantities, additives, allergens and order.
export function comparePacket(list:string[], packet:string[]) {
  const key = (s:string)=>s.normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ');
  const pending = packet.map((raw,index)=>({raw,index,key:key(raw)}));
  const absent:string[]=[];
  let reordered=false;
  for (const [index,raw] of list.entries()) {
    const position=pending.findIndex(item=>item.key===key(raw));
    if (position<0) absent.push(raw);
    else if (pending.splice(position,1)[0].index!==index) reordered=true;
  }
  return {listOnly:absent,packetOnly:pending.map(i=>i.raw),
    orderChanged:!absent.length && !pending.length && reordered};
}
