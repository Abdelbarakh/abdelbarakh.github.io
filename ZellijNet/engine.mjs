export const need=(condition,message)=>{if(!condition)throw Error(message)};
export const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
export const name=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,39}$/.test(x);
export const array=(x,max)=>Array.isArray(x)&&x.length<=max;
export function analyze(d){
need(object(d)&&array(d.nodes,100)&&d.nodes.length>0&&d.nodes.every(name)&&new Set(d.nodes).size===d.nodes.length,'Invalid unique nodes');
const nodes=d.nodes; need(nodes.includes(d.source)&&nodes.includes(d.destination)&&array(d.links,500)&&array(d.disabled,500),'Invalid endpoints or links');
const adjacency=new Map(nodes.map(n=>[n,[]]));const keys=new Set();
for(const link of d.links){need(Array.isArray(link)&&link.length===3,'Link must contain endpoints and cost');const [a,b,w]=link;need(a!==b&&adjacency.has(a)&&adjacency.has(b)&&int(w,1,100000),'Invalid link');const key=[a,b].sort().join('|');need(!keys.has(key),'Duplicate link');keys.add(key);}
need(d.disabled.every(k=>typeof k==='string'&&keys.has(k)),'Unknown disabled link; use sorted A|B');
for(const [a,b,w] of d.links){if(!d.disabled.includes([a,b].sort().join('|'))){adjacency.get(a).push([b,w]);adjacency.get(b).push([a,w])}}
const dist=new Map(nodes.map(n=>[n,Infinity])),prev=new Map(),remaining=new Set(nodes);dist.set(d.source,0);
while(remaining.size){const u=[...remaining].sort((a,b)=>dist.get(a)-dist.get(b)||a.localeCompare(b))[0];if(!Number.isFinite(dist.get(u)))break;remaining.delete(u);for(const [v,w] of adjacency.get(u)){const cost=dist.get(u)+w;if(cost<dist.get(v)){dist.set(v,cost);prev.set(v,u)}}}
const reachable=Number.isFinite(dist.get(d.destination)),path=[];if(reachable){let n=d.destination;while(n!==undefined){path.unshift(n);n=prev.get(n)}}
return {status:reachable?'Route available':'No route',metrics:[['Nodes',nodes.length],['Active links',d.links.length-new Set(d.disabled).size],['Path cost',reachable?dist.get(d.destination):'—']],columns:['Node','Distance','Previous hop'],rows:nodes.map(n=>[n,Number.isFinite(dist.get(n))?dist.get(n):'Unreachable',prev.get(n)||'—']),path,detail:reachable?path.join(' → '):'Destination disconnected'};
}
