export const need=(condition,message)=>{if(!condition)throw Error(message)};
export const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
export const name=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,39}$/.test(x);
export const array=(x,max)=>Array.isArray(x)&&x.length<=max;
export function validate(state){need(object(state)&&Object.keys(state).length<=256,'Invalid interface object');for(const [k,v] of Object.entries(state)){need(name(k)&&object(v)&&Object.keys(v).sort().join(',')==='enabled,mtu,vlan'&&typeof v.enabled==='boolean'&&int(v.vlan,1,4094)&&int(v.mtu,576,9216),'Invalid interface configuration: '+k)}return state}
export function analyze(d){need(object(d),'Expected current and desired states');validate(d.current);validate(d.desired);const rows=[],keys=[...new Set([...Object.keys(d.current),...Object.keys(d.desired)])].sort();let changes=0;const show=x=>x===undefined?'—':String(x);
for(const k of keys){const a=Object.hasOwn(d.current,k)?d.current[k]:undefined,b=Object.hasOwn(d.desired,k)?d.desired[k]:undefined;for(const field of ['enabled','vlan','mtu']){if(a?.[field]!==b?.[field]){changes++;rows.push([k,field,show(a?.[field]),show(b?.[field])])}}}
return{status:changes?'Drift detected':'In sync',metrics:[['Current interfaces',Object.keys(d.current).length],['Desired interfaces',Object.keys(d.desired).length],['Field changes',changes]],columns:['Interface','Field','Observed','Desired'],rows,detail:'Plan only. Use local CLI apply/rollback for a file-backed transaction.'};}
