export const need=(condition,message)=>{if(!condition)throw Error(message)};
export const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
export const name=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,39}$/.test(x);
export const array=(x,max)=>Array.isArray(x)&&x.length<=max;
export function analyze(buffer){
need(buffer instanceof Uint8Array&&buffer.byteLength>=24&&buffer.byteLength<=16*1024*1024,'Expected classic PCAP (24 B–16 MiB)');const v=new DataView(buffer.buffer,buffer.byteOffset,buffer.byteLength);const magic=v.getUint32(0);const little=magic===0xd4c3b2a1||magic===0x4d3cb2a1;need(little||magic===0xa1b2c3d4||magic===0xa1b23c4d,'Unsupported PCAP magic');need(v.getUint16(4,little)===2&&v.getUint16(6,little)===4&&v.getUint32(20,little)===1,'Only classic PCAP 2.4 Ethernet supported');const snap=v.getUint32(16,little);need(snap>0,'Invalid snaplen');
let p=24,count=0,bytes=0;const g=new Map(),rows=[];const ip=i=>Array.from(buffer.subarray(i,i+4)).join('.');
while(p<buffer.length){need(p+16<=buffer.length&&count<100000,'Truncated or oversized record list');const cap=v.getUint32(p+8,little),original=v.getUint32(p+12,little);p+=16;need(cap<=snap&&cap<=original&&p+cap<=buffer.length,'Invalid captured frame length');let protocol='Other',src='—',dst='—';
if(cap>=14&&v.getUint16(p+12)===0x0800&&cap>=34){const q=p+14,ihl=(buffer[q]&15)*4,total=v.getUint16(q+2);if(buffer[q]>>>4===4&&ihl>=20&&total>=ihl&&cap>=14+ihl){src=ip(q+12);dst=ip(q+16);protocol=({1:'ICMP',6:'TCP',17:'UDP'})[buffer[q+9]]||'IPv4 other';}}
g.set(protocol,(g.get(protocol)||0)+1);count++;bytes+=original;if(rows.length<250)rows.push([count,protocol,src,dst,original]);p+=cap;}
return{status:'Capture analyzed',metrics:[['Frames',count],['Wire bytes',bytes],['Protocol categories',g.size]],columns:['Frame','Protocol','Source IPv4','Destination IPv4','Wire bytes'],rows,bars:[...g].map(([k,n])=>[k,Math.round(n/Math.max(1,count)*100)]),detail:'First 250 frame headers shown. Payloads are not displayed or transmitted.'};
}
