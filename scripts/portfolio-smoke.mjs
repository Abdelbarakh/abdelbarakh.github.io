import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {setTimeout as delay} from 'node:timers/promises';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const root=process.argv[2]||'.';
const port=18765, base='http://127.0.0.1:'+port;
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
let browser;
try {
  for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break}catch{};await delay(100)}
  browser=await chromium.launch({headless:true});
  for(const width of [1440,390,320]){
    const context=await browser.newContext({viewport:{width,height:900},colorScheme:'light'});
    const page=await context.newPage();
    await page.goto(base);
    const filters=page.locator('#projects .filter'), projects=page.locator('#projects .project[data-group]');
    assert.equal(await projects.count(),23);
    const locale=page.locator('#studio-language');
    assert.equal(await locale.locator('option').count(),11);
    await locale.selectOption('ar');
    assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
    assert.equal(await page.locator('#projects h2').textContent(),'المشاريع');
    assert.equal(await projects.nth(0).locator('h3').textContent(),'ZellijOps');
    await locale.selectOption('ja');
    assert.equal(await page.locator('html').getAttribute('lang'),'ja');
    assert.equal(await page.locator('#projects h2').textContent(),'プロジェクト');
    for(const lang of ['de','fr','es','pt-BR','zh-CN','ja','ko','hi','tr','ar']){
      await locale.selectOption(lang);
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      assert.equal(await page.locator('html').getAttribute('dir'),lang==='ar'?'rtl':'ltr');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Homepage overflow: '+lang+' at '+width);
      await page.reload();assert.equal(await locale.inputValue(),lang);
    }
    await locale.selectOption('en');
    assert.equal(await page.locator('#projects h2').textContent(),'Projects');
    const resources=page.locator('section:not(#projects) .project');
    assert.equal(await resources.count(),3);
    for(const [filter,count] of [['engineering',16],['ai',7],['all',23]]){
      await page.locator('#projects [data-filter="'+filter+'"]').click();
      assert.equal(await projects.filter({visible:true}).count(),count);
      assert.equal(await resources.filter({visible:true}).count(),3,'Resources must not disappear');
    }
    const links=await projects.locator('a').evaluateAll(as=>as.filter(a=>a.textContent==='Case Study').map(a=>a.getAttribute('href')));
    assert.equal(new Set(links).size,23);
    await page.locator('#theme').click();
    assert(await page.locator('html').evaluate(el=>el.classList.contains('dark')));
    assert(links.includes("/case-studies/zellijdesk/"));
    assert.equal(links.filter(link=>link.startsWith("/")).length,23);
    for(const link of links.filter(link=>link.startsWith("/"))){
      const response=await page.goto(base+link);
      assert.equal(response.status(),200);
      assert.equal(await page.locator('h1').count(),1);
      assert(await page.getByRole('heading',{name:'Verified results'}).isVisible());
      assert(await page.getByRole('heading',{name:'Limitations & next steps'}).isVisible());
      assert(await page.getByRole('link',{name:'Technical deep-dive'}).first().isVisible());
      assert(await page.locator('html').evaluate(el=>el.classList.contains('dark')));
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Case page overflow: '+link+' at '+width);
      const mark=await page.locator('header .brand .mark').boundingBox();
      assert(mark.x>=0&&mark.x+mark.width<=width,'Header mark overflow');
      await page.locator('#theme').click();assert(await page.locator('html').evaluate(el=>el.classList.contains('light')));
      await page.locator('#theme').click();
    }
    await page.goto(base+'/ZellijOps/');
    await page.getByRole('button',{name:'Run HTTP probe'}).click();await page.waitForFunction(()=>document.querySelector('#requests').textContent==='1');assert.equal(await page.locator('#status').textContent(),'200');
    await page.getByRole('button',{name:'Deploy broken image'}).click();assert.match(await page.locator('#release').textContent(),/ImagePullBackOff/);
    await page.getByRole('button',{name:'Roll back'}).click();assert.match(await page.locator('#release').textContent(),/healthy/);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'ZellijOps overflow');
    await page.goto(base+'/ZellijOps/v2/');await page.locator('#run').click();assert.match(await page.locator('#result').textContent(),/503/);await page.locator('#recover').click();assert(!/503/.test(await page.locator('#result').textContent()));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    await page.goto(base+'/ZellijInfra/');await page.locator('#language').selectOption('en');assert.match(await page.locator('#status').textContent(),/3 subnets/);await page.locator('#count').fill('65');await page.locator('#run').click();assert.match(await page.locator('#status').textContent(),/Invalid/);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    await page.goto(base+'/ZellijSecOps/');await page.locator('#language').selectOption('en');assert.equal(await page.locator('#status').textContent(),'8 findings');await page.locator('#safe').click();assert.equal(await page.locator('#status').textContent(),'0 findings');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    for(const [name,status] of [["ZellijNet", "Route available"], ["ZellijNOC", "Measurements analyzed"], ["ZellijPacket", "Capture analyzed"], ["ZellijNetAuto", "Drift detected"], ["ZellijMesh", "Policy evaluated"]]){await page.goto(base+"/"+name+"/");await page.waitForFunction(s=>document.querySelector("#status")?.textContent===s,status);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.locator("#reset").click();assert.equal(await page.locator("#status").textContent(),status);}
    await page.goto(base+'/ZellijCloud/');await page.locator('#language').selectOption('en');await page.waitForFunction(()=>document.querySelector('#status')?.textContent==='Configuration valid');await page.locator('[data-provider="gcp"]').click();assert.match(await page.locator('tbody').textContent(),/google_compute_network/);await page.locator('#count').fill('100');assert(!await page.locator('#export').isEnabled());await page.locator('#reset').click();assert(await page.locator('#export').isEnabled());assert.equal(await page.locator('.graphnode').count(),9);await page.locator('[data-resource="aws_subnet.subnet_1"]').click();assert.match(await page.locator('.inspecthead').textContent(),/aws_subnet.subnet_1/);await page.locator('[data-view="map"]').click();await page.locator('.regionchoices button').filter({hasText:'germanywestcentral'}).click();assert.equal(await page.locator('#region').inputValue(),'germanywestcentral');await page.locator('[data-view="compare"]').click();await page.locator('#compare-add').click();assert.equal(await page.locator('.comparegrid article').count(),1);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    await page.goto(base+'/ZellijKube/');await page.locator('#language').selectOption('en');await page.waitForFunction(()=>document.querySelector('#status')?.textContent==='Design valid');assert.equal(await page.locator('.plannedpods .pod').count(),3);await page.locator('[data-view="designer"]').click();await page.locator('#replicas').fill('99');assert(!await page.locator('#export').isEnabled());await page.locator('#reset').click();assert(await page.locator('#export').isEnabled());assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    for(const n of ["ZellijFinOps","ZellijCloudSec","ZellijServerless"]){await page.goto(base+"/"+n+"/");await page.locator('#language').selectOption('en');if(n==="ZellijServerless"){await page.locator('#invoke').click();assert.match(await page.locator('tbody').textContent(),/success/);}else{await page.locator('#sample').click();assert(await page.locator('tbody tr').count()>0);}assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));}
    await page.goto(base+'/ZellijCloudDR/');await page.locator('#language').selectOption('en');await page.locator('#sample').click();await page.locator('#backup').click();await page.locator('#drill').click();await page.locator('#result').waitFor();assert.match(await page.locator('#result').textContent(),/3 files recovered/);await page.locator('#failback').click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    for(const path of ['/lab/','/blog/','/benchmarks/','/status/']){
      assert.equal((await page.goto(base+path)).status(),200);
      assert.equal(await page.locator('header a[href="/#about"]').count(),1);
      const mark=await page.locator('header .brand .mark').boundingBox();
      assert(mark.x>=0&&mark.x+mark.width<=width,'Header mark overflow: '+path);
    }
    console.log('PASS viewport '+width+': filters, resource visibility, 23 local case pages, theme persistence/toggle and studio navigation.');
    await context.close();
  }
} finally {await browser?.close();server.kill();}

