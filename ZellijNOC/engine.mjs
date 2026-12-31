export const need=(condition,message)=>{if(!condition)throw Error(message)};
export const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
export const name=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,39}$/.test(x);
export const array=(x,max)=>Array.isArray(x)&&x.length<=max;
export function analyze(d){
need(object(d)&&array(d.samples,10000)&&d.samples.length>0,'Expected 1–10000 samples');const groups=new Map();
for(const s of d.samples){need(object(s)&&name(s.service)&&typeof s.ok==='boolean'&&(s.ok?typeof s.ms==='number'&&Number.isFinite(s.ms)&&s.ms>=0&&s.ms<=600000:s.ms===null),'Invalid sample');if(!groups.has(s.service))groups.set(s.service,[]);groups.get(s.service).push(s)}
const good=d.samples.filter(s=>s.ok);const pct=(a,b)=>Math.round(a/b*10000)/100;
const rows=[...groups].map(([n,s])=>{const ok=s.filter(x=>x.ok),sorted=ok.map(x=>x.ms).sort((a,b)=>a-b);return[n,s.length,pct(ok.length,s.length)+'%',sorted.length?sorted[Math.ceil(sorted.length*.95)-1].toFixed(2):'—',s.at(-1).ok?'UP':'DOWN']});
return{status:'Measurements analyzed',metrics:[['Services',groups.size],['Availability',pct(good.length,d.samples.length)+'%'],['Failed probes',d.samples.length-good.length]],columns:['Service','Samples','Availability','p95 ms (successful)','Last state'],rows,bars:[...groups].map(([n,s])=>[n,pct(s.filter(x=>x.ok).length,s.length)]),detail:'Availability is successful observations / total; not a time-weighted SLA.'};
}
