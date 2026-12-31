'use strict';
const $=id=>document.getElementById(id);
let samples=[],count=0,failures=0,sum=0;
function render(){
  const last=samples.at(-1), peak=Math.max(0,...samples.map(s=>s.ms));
  $('status').textContent=last?.status??'—'; $('requests').textContent=count;
  $('errors').textContent=failures; $('latency').textContent=count?(sum/count).toFixed(1)+' ms':'—';
  $('connection').textContent=last?(last.ok?'HTTP reachable':'Probe failed'):'Not checked';
  $('connection').className='state'+(last?(last.ok?' ok':' bad'):'');
  $('peak').textContent=last?'Peak: '+peak.toFixed(1)+' ms':'Peak: —';
  const empty=document.createElement('p');empty.textContent='Run a probe to start collecting observations.';
  $('chart').replaceChildren(...(samples.length?samples.map(s=>{const bar=document.createElement('div');bar.className='bar';bar.style.height=Math.max(2,s.ms/Math.max(peak,.001)*100)+'%';if(!s.ok)bar.style.background='#d45d47';bar.title=s.ms.toFixed(1)+' ms · '+s.status;return bar}):[empty]));
  $('chart').setAttribute('aria-label',samples.length?'Last '+samples.length+' browser HTTP checks; peak '+peak.toFixed(1)+' ms':'No probes yet');
  const rows=samples.slice().reverse().map(s=>{const tr=document.createElement('tr');for(const v of [s.time,s.status,s.ms.toFixed(1)+' ms']){const td=document.createElement('td');td.textContent=v;tr.append(td)}return tr});
  if(!rows.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=3;td.textContent='No measurements yet';tr.append(td);rows.push(tr)}
  $('ledger').replaceChildren(...rows);
}
$('probe').onclick=async()=>{if($('probe').disabled)return;$('probe').disabled=$('reset').disabled=true;const start=performance.now();let status='Network error',ok=false;
  try{const response=await fetch('./health.json',{cache:'no-store',signal:AbortSignal.timeout(8000)});status=String(response.status);const payload=await response.json();ok=response.ok&&payload.resource==='static-health-file'&&payload.status==='ok';if(response.ok&&!ok)status+=' invalid';}catch{if(status!=='Network error')status+=' invalid';}
  const ms=performance.now()-start;count++;sum+=ms;if(!ok)failures++;samples.push({ms,status,ok,time:new Date().toLocaleTimeString()});if(samples.length>40)samples.shift();render();$('probe').disabled=$('reset').disabled=false;
};
$('reset').onclick=()=>{samples=[];count=failures=sum=0;render()};
function event(text){const li=document.createElement('li');li.textContent=text;$('events').append(li)}
function state(failed){$('deployment').className=$('readiness').className=failed?'failed':'good';$('release').textContent=failed?'v2 · ImagePullBackOff':'v1 · healthy';$('ready').textContent=failed?'Not ready (simulated)':'Ready (simulated)';$('deploy').disabled=failed;$('rollback').disabled=!failed}
$('deploy').onclick=()=>{state(true);event('v2 rollout requested; image unavailable. Readiness fails.');};
$('rollback').onclick=()=>{state(false);event('Rolled back to v1; readiness restored.');};
$('restart').onclick=()=>{$('events').replaceChildren();state(false);event('Healthy baseline v1.');};
state(false);render();
