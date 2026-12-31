export const need=(condition,message)=>{if(!condition)throw Error(message)};
export const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
export const name=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,39}$/.test(x);
export const array=(x,max)=>Array.isArray(x)&&x.length<=max;
const ip=x=>typeof x==='string'&&x.split('.').length===4&&x.split('.').every(s=>/^(0|[1-9]\d{0,2})$/.test(s)&&Number(s)<=255);
export function analyze(d){need(object(d)&&object(d.zones)&&Object.keys(d.zones).length<=100&&array(d.rules,500)&&array(d.requests,1000),'Invalid policy object');const names=Object.keys(d.zones);need(names.length>0&&names.every(name)&&Object.values(d.zones).every(ip)&&new Set(Object.values(d.zones)).size===names.length,'Invalid or duplicate IPv4 addresses');
const key=s=>{need(object(s)&&names.includes(s.from)&&names.includes(s.to)&&s.from!==s.to&&int(s.port,1,65535),'Invalid TCP policy tuple');return s.from+'|'+s.to+'|'+s.port};const allow=new Set(d.rules.map(key));const rows=d.requests.map(s=>[s.from,s.to,s.port,allow.has(key(s))?'ALLOW':'DENY']);const count=rows.filter(r=>r[3]==='ALLOW').length;
const detail='table inet zellij_lab {\n chain forward {\n  type filter hook forward priority 0; policy drop;\n  ct state established,related accept\n'+[...allow].map(k=>{const [a,b,p]=k.split('|');return '  ip saddr '+d.zones[a]+' ip daddr '+d.zones[b]+' tcp dport '+p+' accept'}).join('\n')+'\n }\n}';
return{status:'Policy evaluated',metrics:[['Rules',allow.size],['Allowed requests',count],['Denied requests',rows.length-count]],columns:['Source','Destination','TCP port','Decision'],rows,detail};}
