import {spawn} from 'node:child_process';
import {mkdtemp, readFile, readdir, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const tmp=await mkdtemp(join(tmpdir(),'heimdall-smoke-'));
const executable=process.env.CHROME_BIN||'google-chrome';
let port;
const child=spawn(executable,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--disable-gpu','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+join(tmp,'profile'),'about:blank'],{stdio:['ignore','ignore','pipe']});
let browserLog='';child.stderr.on('data',chunk=>{browserLog=(browserLog+chunk).slice(-6000)});
let launchError;child.on('error',e=>{launchError=e});child.on('exit',(code,signal)=>{launchError=Error('Chromium exited '+code+' '+signal+' '+browserLog)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn){let last;for(let i=0;i<300;i++){if(launchError)throw launchError;try{const v=await fn();if(v)return v}catch(e){last=e}await sleep(100)}throw Error('Timed out: '+(last||'')+' '+browserLog)}
let ws,seq=0;
const pending=new Map(),pageErrors=[],external=[];
try{
 port=await until(async()=>Number((await readFile(join(tmp,'profile','DevToolsActivePort'),'utf8')).split('\n')[0]));
 const tabs=await until(async()=>{const r=await fetch('http://127.0.0.1:'+port+'/json/list');return r.ok?await r.json():null});
 ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true})});
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}}else if(m.method==='Runtime.exceptionThrown')pageErrors.push(m.params.exceptionDetails.text);else if(m.method==='Network.requestWillBeSent'&&/^https?:/.test(m.params.request.url))external.push(m.params.request.url)});
 const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));setTimeout(()=>{if(pending.delete(id))reject(Error('CDP timeout '+method))},8000).unref()});
 const evaluate=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
 await call('Page.enable');await call('Runtime.enable');await call('Network.enable');
 await call('Page.setDownloadBehavior',{behavior:'allow',downloadPath:tmp});
 await call('Emulation.setDeviceMetricsOverride',{width:1360,height:900,deviceScaleFactor:1,mobile:false});
 const nav=await call('Page.navigate',{url:pathToFileURL(join(root,'docs/index.html')).href});if(nav.errorText)throw Error(nav.errorText);
 await until(()=>evaluate("document.querySelector('#count')?.textContent==='104'"));
 assert(await evaluate("Object.keys(variantOptions).every(k=>choiceSet(k).size===0)"));
 // Exercise complete reference maps explicitly in regression tests.
 await evaluate("Object.entries(variantOptions).forEach(([k,opts])=>opts.forEach(([id])=>choiceSet(k).add(id)));renderFamily()");

 await evaluate("document.querySelector('#search').value='636';document.querySelector('#search').dispatchEvent(new Event('input',{bubbles:true}))");
 assert.equal(await evaluate("document.querySelectorAll('#rows tr').length"),5);
 await evaluate("document.querySelector('#selectVisible').click()");
 assert.match(await evaluate("document.querySelector('#draft').textContent"),/5 selected|5 selected \(Excel\)/);
 await evaluate("document.querySelector('#draft').click()");
 const filename=await until(async()=> (await readdir(tmp)).find(n=>n.endsWith('.xlsx')));
 const bytes=await readFile(join(tmp,filename));assert.equal(bytes.subarray(0,2).toString(),'PK');assert(bytes.includes(Buffer.from('Source IP/CIDR')));assert(bytes.includes(Buffer.from('DRAFT')));assert(bytes.includes(Buffer.from('PM Matrix')));assert(bytes.includes(Buffer.from('Engineering Detail')));
 assert.equal(await evaluate("document.querySelector('#draftAll').textContent"),'Export all 104 rules (Excel)');
 await evaluate("document.querySelector('#draftAll').click()");
 const allFilename='Heimdall_All_Rules_Draft_Firewall_Matrix.xlsx';
 await until(async()=> (await readdir(tmp)).includes(allFilename));
 const allBytes=await readFile(join(tmp,allFilename));
 const catalogue=JSON.parse(await readFile(join(root,'src/catalogue.json'),'utf8'));
 assert.equal(allBytes.subarray(0,2).toString(),'PK');
 const allXml=allBytes.toString('utf8');
 for(const r of catalogue) assert(allXml.includes('>'+r.id+'</t>'),'Missing catalogue record '+r.id);
 assert(allXml.includes('DRAFT')&&allXml.includes('Source IP/CIDR')&&allXml.includes('Use Case')&&allXml.includes('VM Creation'));
 assert.equal(await evaluate("document.querySelector('#draft').textContent"),'Export 5 selected (Excel)');
 assert.equal(await evaluate("document.querySelectorAll('#rows tr').length"),5);
 await evaluate("document.querySelector('#clearSelection').click()");
 assert.equal(await evaluate("document.querySelector('#draft').disabled"),true);
 await evaluate("document.querySelector('#search').value='Windows tenant VM NXDOMAIN';document.querySelector('#search').dispatchEvent(new Event('input',{bubbles:true}))");
 assert.equal(await evaluate("document.querySelectorAll('#rows tr').length"),1);
 assert(await evaluate("document.querySelector('#details').textContent.includes('configured resolver')"));
 assert(await evaluate("document.querySelector('#details').textContent.includes('not proof')"));
 await evaluate("document.querySelector('#search').value='RHEL tenant VM SSH connection timed out';document.querySelector('#search').dispatchEvent(new Event('input',{bubbles:true}))");
 assert.equal(await evaluate("document.querySelectorAll('#rows tr').length"),1);
 assert(await evaluate("document.querySelector('#details').textContent.includes('Timeout') || document.querySelector('#details').textContent.includes('timeout')"));
 assert(await evaluate("document.querySelector('#details').textContent.includes('not proof of a firewall block')"));
 await evaluate("document.querySelector('#rhelChecklist').click()");
 assert.equal(await evaluate("document.querySelector('#focus').value"),'RHEL tenant VM');
 assert(await evaluate("document.querySelector('#checklistNote').textContent.includes('SSSD')"));
 assert.equal(await evaluate("document.querySelector('#draft').disabled"),true);
 await evaluate("document.querySelector('#aapChecklist').click()");
 assert.equal(await evaluate("document.querySelector('#focus').value"),'AAP execution node');
 assert(await evaluate("document.querySelector('#checklistNote').textContent.includes('delegated tasks')"));
 assert(await evaluate("document.querySelector('#rows').textContent.includes('Windows tenant VM')"));
 // Whole family, direction, opt-in baseline, and actual scoped XLSX.
 assert.equal(await evaluate("document.querySelector('#familySelect').value"),'AAP');
 const productCount=await evaluate("familyData().length");
 assert(productCount>10);
 assert(await evaluate("familyData().some(r=>r.id==='H-054')"));
 await evaluate("document.querySelector('#familyScope').value='deployment';document.querySelector('#familyScope').dispatchEvent(new Event('change'))");
 assert.equal(await evaluate("familyData().length"),productCount);
 await evaluate("document.querySelector('#familyOptions input[data-rule-id=H-028]').click()");
 assert.equal(await evaluate("familyData().length"),productCount+8);
 assert(await evaluate("familyData().some(r=>r.source==='AAP PostgreSQL'&&r.destination==='RHEL Apache-backed repository'&&r.port==='443')"));
 await evaluate("document.querySelector('#scopeExport button').click()");
 const productFilename='Heimdall_Product_Draft.xlsx';
 await until(async()=> (await readdir(tmp)).includes(productFilename));
 const scopedXml=(await readFile(join(tmp,productFilename))).toString('utf8');
 assert(scopedXml.includes('H-028@AAP PostgreSQL')&&scopedXml.includes('H-054')&&!scopedXml.includes('>H-001</t>'));
 assert(scopedXml.includes('DRAFT — not approved')&&scopedXml.includes('VM Creation'));
 const verifyPaths=async()=>{
   assert(await evaluate(`JSON.stringify([...document.querySelectorAll('.family-rel')].map(row=>[...row.children].slice(0,3).map(c=>c.textContent).join('|')).sort())===JSON.stringify(familyData().map(r=>[endpointLabel(r,'source'),r.port+' / '+r.protocol,endpointLabel(r,'destination')].join('|')).sort())`));
   assert(await evaluate("Array.from(document.querySelectorAll('.flow-port')).every(e=>e.offsetWidth>0&&e.scrollWidth<=e.clientWidth+1)"));
 };
 const verifyOverview=async()=>{
   const result=await evaluate(`(()=>{
     const svg=$('familyGraph').querySelector('svg');
     const labels=[...svg.querySelectorAll('.map-port')],edges=[...svg.querySelectorAll('path[marker-end]')];
     const boxes=[...svg.querySelectorAll('rect')].map(n=>n.getBoundingClientRect());
     const overlap=boxes.some((a,i)=>boxes.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top));
     const displayed=labels.flatMap((l,i)=>Array(+l.dataset.count).fill(l.textContent)).sort();
     const expected=familyData().map(r=>r.port+' / '+r.protocol).sort();
     const directions=edges.flatMap(e=>e.querySelector('title').textContent.split('\\n')).sort();
     const paths=familyData().map(r=>endpointLabel(r,'source')+' → '+endpointLabel(r,'destination')+' · '+r.port+' / '+r.protocol+' · '+r.purpose).sort();
     return {visible:labels.every(n=>n.getBoundingClientRect().width>0),overlap,
       ports:JSON.stringify(displayed)===JSON.stringify(expected),directions:JSON.stringify(paths)===JSON.stringify(directions),
       onePerArrow:labels.length===edges.length};
   })()`);
   assert.deepEqual(result,{visible:true,overlap:false,ports:true,directions:true,onePerArrow:true});
 };
 await verifyPaths();
 await evaluate("$('mapMode').value='overview';$('mapMode').dispatchEvent(new Event('change'))");
 assert(await evaluate("$('familyGraph').offsetHeight>0"));
 await evaluate("[...document.querySelectorAll('#familyGraph svg text')].find(n=>n.textContent==='RHEL Apache-backed repository').dispatchEvent(new MouseEvent('click'))");
 assert.equal(await evaluate("document.querySelector('#familySelect').value"),'AAP');
 for(const family of await evaluate("Array.from($('familySelect').options,o=>o.value)")){
   await evaluate("document.querySelector('#familySelect').value="+JSON.stringify(family)+";document.querySelector('#familySelect').dispatchEvent(new Event('change'))");
   assert(await evaluate("familyData().length>0"));await verifyPaths();
   await verifyOverview();
 }
 await evaluate("document.querySelector('#familySelect').value='AAP';document.querySelector('#familySelect').dispatchEvent(new Event('change'));document.querySelector('#familyScope').value='product';document.querySelector('#familyScope').dispatchEvent(new Event('change'))");
 await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await evaluate("$('mapMode').value='ports';$('mapMode').dispatchEvent(new Event('change'))");
 await verifyPaths();
 assert(await evaluate("$('familyGraph').hidden"));
 assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"),'Mobile horizontal page overflow');
 assert(await evaluate("document.querySelector('#draftAll').getBoundingClientRect().width>0"));
 assert(await evaluate("getComputedStyle(document.querySelector('#graph')).display==='none'"));
 assert(await evaluate("getComputedStyle(document.querySelector('#dependencyList')).display!=='none'"));
 assert(await evaluate("document.querySelectorAll('#dependencyList button').length>0"));
 const peer=await evaluate("document.querySelector('#dependencyList button').firstChild.textContent.slice(2)");
 await evaluate("document.querySelector('#dependencyList button').click()");
 assert.equal(await evaluate("document.querySelector('#focus').value"),peer);
 await evaluate("document.querySelector('#focus').value='AAP PostgreSQL';document.querySelector('#focus').dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#impactPanel summary').click()");
 await until(()=>evaluate("document.querySelector('#impactResults')?.textContent.includes('API client → AAP platform gateway → AAP PostgreSQL')"));
 assert(await evaluate("document.querySelector('#impactFocus').textContent==='AAP PostgreSQL'"));
 assert(await evaluate("document.querySelector('#impactResults').textContent.includes('No cascading impact established.')"));
 await evaluate("document.querySelectorAll('#impactResults details')[2].querySelector('summary').click()");
 assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"),'Impact panel mobile overflow');
 await evaluate("document.querySelector('#impactPanel summary').click()");
 await evaluate("document.querySelector('#search').value='GitLab Runner x509';document.querySelector('#search').dispatchEvent(new Event('input',{bubbles:true}))");
 assert.equal(await evaluate("document.querySelectorAll('#rows tr').length"),1);
 assert(await evaluate("document.querySelector('#details').textContent.includes('certificate signed by unknown authority')"));
 assert(await evaluate("document.querySelector('#details').textContent.includes('5 · Escalate')"));
 await evaluate("document.querySelector('#details .diag-more summary').click()");
 assert(await evaluate("document.querySelector('#details .diag-more').open"));
 assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"),'Diagnosis mobile overflow');
 // Exercise actual controls with every optional baseline enabled as a stress fixture.
 await evaluate("$('familySelect').value='AAP';$('familySelect').dispatchEvent(new Event('change'));$('familyScope').value='deployment';$('familyScope').dispatchEvent(new Event('change'));for(let i=0;i<24;i++)$('familyOptions').querySelector('input:not(:checked)')?.click()");
 assert.equal(await evaluate("document.querySelectorAll('.family-rel').length"),213);
 assert.equal(await evaluate("familyData().filter(eligible).length"),0);
 await evaluate("$('expandMap').click();$('layerView').value='platform';$('layerView').onchange();$('vmRole').value='AAP PostgreSQL';$('vmRole').onchange()");
 assert.equal(await evaluate("familyData().length"),24);
 await verifyPaths();
 assert(await evaluate("familyData().some(r=>r.source==='NetBackup media server'&&r.destination==='AAP PostgreSQL')"));
 assert(await evaluate("familyData().some(r=>r.source==='AAP PostgreSQL'&&r.destination==='Dynatrace ActiveGate')"));
 assert(await evaluate("familyData().some(r=>r.destination==='Active Directory domain controller')"));
 assert(await evaluate("familyData().some(r=>r.destination==='DNS resolver')"));
 await evaluate("$('mapMode').value='overview';$('mapMode').onchange()");
 await verifyOverview();
 await evaluate("$('expandMap').click();$('layerView').value='combined';$('vmRole').value='';$('vmRole').onchange()");
 assert.equal(await evaluate("familyData().length"),213);
 await evaluate("$('version').value='24';$('version').onchange();$('familyScope').value='all';$('familyScope').onchange()");
 assert.equal(await evaluate('familyData().length'),167);
 await verifyOverview();await verifyPaths();
 await evaluate("$('bothProfiles').click()");
 const bothFile='Heimdall_AAP_Both_Draft.xlsx';
 await until(async()=> (await readdir(tmp)).includes(bothFile));
 const combined=(await readFile(join(tmp,bothFile))).toString('utf8');
 assert(combined.includes('Master Matrix')&&combined.includes('AAP 2.4 · RPM')&&combined.includes('AAP 2.6 · Containerised'));
 await evaluate("$('version').value='26';$('version').onchange()");
 assert.equal(await evaluate('familyData().length'),226);
 await verifyOverview();await verifyPaths();
 await evaluate("$('familyScope').value='deployment';$('familyScope').onchange();showControls(true);$('toggleControls').click()");
 assert(await evaluate("$('controls').hidden&&$('workspace').getBoundingClientRect().top<document.querySelector('.bar').getBoundingClientRect().top"));
 for(const width of [320,390,768,1360]){
   await call('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<800});
   for(const name of await evaluate("Array.from($('familySelect').options,o=>o.value)")){
     await evaluate("$('familySelect').value="+JSON.stringify(name)+";$('familySelect').dispatchEvent(new Event('change'))");
     await verifyPaths();
     await evaluate("$('mapMode').value='overview';$('mapMode').dispatchEvent(new Event('change'))");
     await verifyOverview();
     await evaluate("$('mapMode').value='ports';$('mapMode').dispatchEvent(new Event('change'))");
     assert(await evaluate(`Array.from(document.querySelectorAll('.family-rel')).every(row=>{
       const [from,port,to]=Array.from(row.children).slice(0,3).map(n=>n.getBoundingClientRect());
       return row.scrollWidth<=row.clientWidth+1 && (innerWidth<=740 ?
         from.bottom<=port.top && port.bottom<=to.top :
         from.right<=port.left && port.right<=to.left);
     })`),name+' path overlap at '+width);
   }
 }
 // Functional diagrams must share a single node for each component.
 for(const k of await evaluate('Object.keys(deployments)')){
   await evaluate(`$('familySelect').value=${JSON.stringify(k)};$('familySelect').onchange();$('familyScope').value='product';$('familyScope').onchange();$('overviewView').click();`);
   await verifyOverview();
   assert(await evaluate(`(()=>{
     const nodes=[...$('familyGraph').querySelectorAll('.map-node')].map(n=>n.dataset.component);
     const canonical=n=>familyKey()==='GitLab'&&n==='GitLab API'?'GitLab':n;
     const roles=[...new Set(familyData().flatMap(r=>[canonical(r.source),canonical(r.destination)]))];
     return nodes.length===roles.length&&nodes.every(n=>roles.includes(n))&&new Set(nodes).size===nodes.length;
    })()`),k+' shared functional components');
 }
 await evaluate("$('familySelect').value='GitLab';$('familySelect').onchange();$('familyScope').value='all';$('familyScope').onchange();showControls(true)");
 assert(await evaluate("!$('gitlabDBPanel').hidden&&$('gitlabDB').value==='bundled'&&familyData().every(r=>![r.source,r.destination].includes('GitLab PostgreSQL'))&&$('familyGraph').textContent.includes('Bundled PostgreSQL · local socket')"));
 await evaluate("$('gitlabDB').value='external';$('gitlabDB').onchange()");
 assert(await evaluate("familyData().some(r=>r.destination==='GitLab PostgreSQL'&&r.port==='5432')&&familyData().some(r=>r.source==='GitLab PostgreSQL'&&r.destination==='DNS resolver')"));
 await verifyOverview();
 await evaluate("$('gitlabDB').value='bundled';$('gitlabDB').onchange()");
 await verifyOverview();
 assert(await evaluate("familyData().every(r=>![r.source,r.destination].includes('GitLab PostgreSQL'))"));
 console.log('PASS bundled vs separate GitLab database profile, inclusive export scope and topology');
 console.log('PASS shared component topology for all 12 non-AAP product families');
 for(const [family,label] of [['Splunk','Splunk Universal Forwarder (Agent)'],['Carbon Black','Carbon Black EDR Sensor (Agent)'],['SEPM','SEP Client (Agent)'],['Tenable','Nessus Agent'],['Dynatrace','Dynatrace OneAgent (Agent)'],['NetBackup','Veritas NetBackup Client (Agent)']]){
   await evaluate(`$('familySelect').value=${JSON.stringify(family)};$('familySelect').onchange();$('familyScope').value='product';$('familyScope').onchange();$('overviewView').click()`);
   assert(await evaluate(`$('familyGraph').textContent.includes(${JSON.stringify(label)})&&$('familyRelations').textContent.includes(${JSON.stringify(label)})`),family+' agent labels');
   await verifyOverview();
 }
 assert(await evaluate("$('familySelect').selectedOptions[0].text==='Veritas NetBackup'&&$('profileTitle').textContent.includes('Veritas NetBackup')"));
 console.log('PASS six agent names in functional map and path list, Veritas NetBackup selection');

 console.log('PASS 13 families at 320, 390, 768 and 1360 px, 213 AAP paths including alternatives, draft gates');
 // Exercise each whole-product map with real control events and saved files.
 for(const k of await evaluate('Object.keys(deployments)')){
   await evaluate(`$('familySelect').value=${JSON.stringify(k)};$('familySelect').onchange();$('familyScope').value='all';$('familyScope').onchange();$('mapMode').value='overview';$('mapMode').onchange();showControls(true)`);
   await verifyPaths();await verifyOverview();
   assert(await evaluate("!$('profileDownloads').hidden&&$('bothProfiles').hidden"));
   const filename='Heimdall_'+k.replaceAll(' ','_')+'_'+(await evaluate('hostType()')).replaceAll(' ','_')+'_All_Draft.xlsx';
   await evaluate("$('familyScope').value='deployment';$('familyScope').onchange();$('vmRole').selectedIndex=1;$('layerView').value='platform';$('vmRole').onchange();$('familyOptions').querySelector('input:not(:checked)').click()");
   assert(await evaluate("familyData().length>0&&familyData().every(r=>inheritedReference.has(r))"));
   await evaluate("$('allProfile').click()");
   await until(async()=> (await readdir(tmp)).includes(filename));
   const contents=(await readFile(join(tmp,filename))).toString('utf8');
   assert(contents.includes('Master Matrix')&&contents.includes(k+' · ')&&contents.includes('Engineering Detail'));
   assert(contents.includes('FLOW-'+k.replaceAll(' ','_')+'-'),k+' whole export includes functional extensions');
   if(k==='GitLab')assert(contents.includes('H-061')&&contents.includes('H-028@GitLab Runner')&&contents.includes('Bundled PostgreSQL')&&!contents.includes('GitLab PostgreSQL'));
 }
 console.log('PASS 12 additional product overlays, labelled all-path diagrams and whole-profile XLSX downloads from filtered views');
 // Verify actual controls against the biggest profile and exact shared paths.
 await evaluate("$('familySelect').value='Dynatrace';$('familySelect').onchange();$('familyScope').value='all';$('familyScope').onchange();$('mapMode').value='overview';$('mapMode').onchange();$('mapGroups').open=true");
 assert.equal(await evaluate('familyData().length'),93);
 const original=await evaluate('planningGroups(familyData()).length');
 await evaluate("$('collapseGroups').click()");
 assert.equal(await evaluate("document.querySelectorAll('.map-port').length"),0);
 assert.equal(await evaluate('familyData().length'),93);
 assert.equal(await evaluate('planningGroups(familyData()).length'),original);
 await evaluate("[...$('groupButtons').children].find(b=>b.textContent.includes('Cluster internal')).click()");
 assert.equal(await evaluate("visibleMapRows(familyData()).length"),32);
 await evaluate("$('expandGroups').click()");
 await verifyOverview();
 await evaluate("$('connectionSelect').value=familyData().find(r=>r.id==='H-011@Dynatrace ActiveGate').id;$('connectionSelect').onchange()");
 assert(await evaluate("$('connectionDetail').textContent.includes('Dynatrace ActiveGate → DNS resolver')"));
 assert.equal(await evaluate("document.querySelectorAll('#familyGraph .path-selected').length"),1);
 assert.equal(await evaluate("document.querySelector('#familyGraph .label-selected').dataset.count"),'1');
 assert(await evaluate("document.querySelectorAll('#familyGraph .path-muted').length>0"));
 await verifyOverview();
 await evaluate("$('clearHighlight').click();$('zoomIn').click();$('zoomIn').click()");
 assert.equal(await evaluate('graphZoom'),1.5625);
 assert(await evaluate("$('familyGraph').querySelector('svg').getBoundingClientRect().width>$('familyGraph').clientWidth"));
 await evaluate("$('familyGraph').scrollTop=0;$('familyGraph').scrollLeft=0;$('familyGraph').scrollIntoView({block:'start'})");
 const point=await evaluate("(()=>{const r=$('familyGraph').getBoundingClientRect();return {x:r.left+22,y:r.top+22}})()");
 await call('Input.dispatchMouseEvent',{type:'mousePressed',x:point.x,y:point.y,button:'left',clickCount:1});
 await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:point.x-18,y:point.y-18,button:'left',buttons:1});
 await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:point.x-18,y:point.y-18,button:'left',clickCount:1});
 assert(await evaluate("$('familyGraph').scrollTop>0&&$('familyGraph').scrollLeft>0"),'drag pan');
 await evaluate("$('fitMap').click()");
 assert(await evaluate("$('familyGraph').querySelector('svg').getBoundingClientRect().width<=$('familyGraph').clientWidth"));
 await evaluate("$('resetMap').click()");
 assert.equal(await evaluate('graphZoom'),1);await verifyOverview();
 for(const width of [320,390,768,1360]){
   await call('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<800});
   await evaluate("$('fitMap').click()");
   assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"),'navigation overflow '+width);
   await evaluate("$('resetMap').click()");
 }
 await evaluate("$('familySelect').value='AAP';$('familySelect').onchange();$('version').value='26';$('version').onchange();$('familyScope').value='all';$('familyScope').onchange();$('collapseGroups').click()");
 assert.equal(await evaluate('familyData().length'),226);
 await evaluate("$('connectionSelect').value=familyData().find(r=>r.id==='H-054').id;$('connectionSelect').onchange()");
 assert(await evaluate("$('connectionDetail').textContent.includes('5432')&&document.querySelectorAll('#familyGraph .path-selected').length===1"));
 await evaluate("$('resetMap').click()");await verifyOverview();
 console.log('PASS group collapse/expand, exact shared connection highlighting, pointer pan, zoom and fit across viewports; export scope unchanged');
 await evaluate("$('backup').click()");
 const packPath=join(tmp,'Heimdall_knowledge_pack.json');
 const pack=await until(async()=>JSON.parse(await readFile(packPath,'utf8')));
 assert.equal(pack.connections.length,catalogue.length);
 assert.deepEqual(pack.connections.map(r=>r.id),catalogue.map(r=>r.id));
 await evaluate(`(async()=>{
   const transfer=new DataTransfer();
   transfer.items.add(new File([JSON.stringify({schema_version:1,connections:[...records].reverse()})],'roundtrip.json',{type:'application/json'}));
   $('file').files=transfer.files;
   const original=window.confirm;
   try{window.confirm=()=>true;await $('file').onchange()}finally{window.confirm=original}
 })()`);
 assert(await evaluate("$('version').hidden&&$('profileDownloads').hidden"));
 assert.equal(await evaluate("records[0].id"),catalogue.at(-1).id);
 await evaluate("$('familySelect').value='AAP';$('familySelect').dispatchEvent(new Event('change'))");
 assert.equal(await evaluate("familyData().length"),20);
 await verifyPaths();
 await evaluate("$('mapMode').value='overview';$('mapMode').dispatchEvent(new Event('change'))");
 await verifyOverview();
 assert.equal(await evaluate("document.querySelectorAll('.map-port').length"),20);
 console.log('PASS overview port labels, non-overlapping boxes and directed connections');
 console.log('PASS JSON backup, browser pack replacement, stale baseline reset');

 assert.deepEqual(pageErrors,[]);assert.deepEqual(external,[]);
 // Fresh handset load, with filters closed and readable port paths by default.
 for(const width of [320,390,430]){
  await call('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});
  // A previous phone viewport can already satisfy pathsView while reload is pending.
  const previousDocument=await evaluate('performance.timeOrigin');
  await call('Page.reload',{ignoreCache:true});
  await until(()=>evaluate("performance.timeOrigin!=="+previousDocument+" && document.readyState==='complete'"));
  await until(()=>evaluate("$('pathsView')?.getAttribute('aria-pressed')==='true'"));
  assert(await evaluate("$('controls').hidden&&$('familyGraph').hidden&&$('zoomControls').hidden"));
  assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"));
  assert(await evaluate(`['toggleControls','expandMap','pathsView','overviewView','mapSearch','connectionSelect'].every(id=>$(id).getBoundingClientRect().height>=44)`),'touch target '+width);
  await evaluate("$('toggleControls').click();$('familySelect').value='Dynatrace';$('familySelect').onchange();variantOptions.Dynatrace.forEach(([id])=>choiceSet('Dynatrace').add(id));$('familyScope').value='all';$('familyScope').onchange();$('toggleControls').click()");
  assert.equal(await evaluate('familyData().length'),93);
  await evaluate("$('mapSearch').value='Hazelcast';$('mapSearch').oninput()");
  assert.equal(await evaluate('visibleMapRows(familyData()).length'),2);
  assert.equal(await evaluate('planningGroups(familyData()).length'),101);
  assert.equal(await evaluate("document.querySelectorAll('.family-rel').length"),2);
  await evaluate("document.querySelector('.flow-port').click()");
  assert(await evaluate("$('connectionDetail').textContent.includes('5701-5710')"));
  await evaluate("$('overviewView').click();$('fitMap').click()");
  assert(await evaluate("!$('familyGraph').hidden&&!$('zoomControls').hidden&&$('familyGraph').querySelector('svg').getBoundingClientRect().width<=$('familyGraph').clientWidth"));
  await evaluate("$('pathsView').click();$('clearMapSearch').click()");
  assert.equal(await evaluate("document.querySelectorAll('.family-rel').length"),93);
  assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"));
 }
 await evaluate("Object.entries(variantOptions).forEach(([k,opts])=>opts.forEach(([id])=>choiceSet(k).add(id)))");
 for(const width of [320,390,430,1360]){
  await call('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<800});
  await evaluate("$('pairMode').click();choosePair('AAP','GitLab');$('version').value='26';$('version').onchange();$('overviewView').click()");
  assert.equal(await evaluate("document.querySelectorAll('#familyGraph .map-port').length"),3);
  assert(await evaluate("!$('controls').hidden&&document.documentElement.scrollWidth<=innerWidth"));
  await evaluate("$('direction').value='forward';$('direction').onchange();$('routeStrip').querySelector('button').click()");
  assert(await evaluate("latestMapRows.length===1&&$('connectionDetail').textContent.includes('HTTPS Git')"));
  await evaluate("$('swapPair').click();$('version').value='24';$('version').onchange()");
  assert(await evaluate("latestMapRows.length===2&&latestMapRows.every(r=>r.destination==='AAP automation controller')"));
  await evaluate("choosePair('GitLab','CyberArk');$('fromProduct').onchange()");
  assert(await evaluate("$('routeStrip').textContent.includes('No verified relationship')&&$('scopeExport').querySelector('button').disabled"));
  await evaluate("$('planMode').click();$('scenario').value='full';$('scenario').onchange();$('includeFunctional').click();$('servicePicks').querySelector('button').click();$('pathsView').click()");
  assert(await evaluate("document.documentElement.scrollWidth<=innerWidth&&latestMapRows.some(r=>r.destination==='DNS resolver')"));
  await evaluate("$('collapseGroups').click()");
  assert.equal(await evaluate("document.querySelectorAll('.family-rel').length"),0);
 }
 await evaluate("$('scopeExport').querySelector('button').click()");
 const planFile='Heimdall_Architecture_Draft.xlsx';
 await until(async()=> (await readdir(tmp)).includes(planFile));
 const planBytes=await readFile(join(tmp,planFile));
 for(const token of ['Master Matrix','CyberArk CCP','DNS resolver','GitLab Runner','Partial planning','AAP 2.4','DRAFT'])assert(planBytes.includes(Buffer.from(token)),token);
 assert(!planBytes.includes(Buffer.from('AAP platform gateway')));
 console.log('PASS Architecture Explorer, directional picks, empty state, phone and desktop, scoped Excel download');
 for(const width of [320,390,430,1360]){
  await call('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<800});
  await evaluate("$('vmMode').click()");
  for(const v of ['24','26']){
   await evaluate("$('version').value='"+v+"';$('version').onchange();$('pathsView').click()");
   assert.equal(await evaluate("$('vmPick').options.length"),v==='24'?6:8);
   assert(await evaluate("!$('vmControls').hidden&&document.documentElement.scrollWidth<=innerWidth"));
   assert.equal(await evaluate("$('vmRoles').textContent.includes('platform gateway')"),v==='26');
   assert(await evaluate("document.querySelectorAll('.family-rel').length===latestMapRows.length"));
   await evaluate("$('overviewView').click();$('fitMap').click()");
   assert(await evaluate("$('familyGraph').querySelector('.map-port')!==null&&document.documentElement.scrollWidth<=innerWidth"));
  }
 }
 await evaluate("$('vmCopy').click();$('vmServices').querySelector('input:not(:checked)').click()");
 assert.equal(await evaluate("vmProfiles[selectedVM().profile].ids.size"),3);
 await evaluate("$('vmSave').click()");
 await until(async()=> (await readdir(tmp)).includes('Heimdall_RHEL_Profile.json'));
 const profileJSON=await readFile(join(tmp,'Heimdall_RHEL_Profile.json'),'utf8');
 assert.equal(JSON.parse(profileJSON).services.length,3);
 await evaluate("$('vmAdd').click();$('vmAssignments').open=true;$('vmRoles').querySelector('input').click()");
 assert.equal(await evaluate("$('vmPick').options.length"),9);
 await evaluate("$('collapseGroups').click();$('scopeExport').querySelector('button').click()");
 const vmFileName='Heimdall_AAP_26_VM_Draft.xlsx';
 await until(async()=> (await readdir(tmp)).includes(vmFileName));
 const vmBytes=await readFile(join(tmp,vmFileName));
 for(const token of ['VM Inventory','Placement Review','VM09','DNS resolver','AAP 2.6'])assert(vmBytes.includes(Buffer.from(token)),token);
 await evaluate("$('singleMode').click()");
 assert(await evaluate("$('vmControls').hidden&&!$('familySelect').hidden"));
 console.log('PASS VM planner mobile and desktop, profile download, VM assignments and scoped workbook');
 await evaluate("optionsByFamily.clear();dbByFamily.clear();$('familySelect').value='SEPM';$('familySelect').onchange();$('familyScope').value='all';$('familyScope').onchange();showControls(true)");
 assert(await evaluate("familyData().every(r=>r.port!=='1433'&&r.destination!=='Peer SEPM')"));
 await evaluate("document.querySelector('#sepmDB').value='external';document.querySelector('#sepmDB').onchange()");
 assert(await evaluate("familyData().some(r=>r.source==='SEPM'&&r.destination==='SEPM SQL Server'&&r.port==='1433')"));
 await evaluate("document.querySelector('[data-variant=SEPM-ha]').click()");
 assert(await evaluate("familyData().some(r=>r.source==='SEPM secondary'&&r.destination==='SEPM SQL Server')&&familyData().every(r=>r.destination!=='Peer SEPM')"));
 await evaluate("document.querySelector('[data-variant=SEPM-replication]').click()");
 assert(await evaluate("familyData().some(r=>r.destination==='Peer SEPM'&&r.port==='8443')"));
 await rm(join(tmp,'Heimdall_SEPM_Windows_All_Draft.xlsx'),{force:true});
 await evaluate("document.querySelector('[data-variant=SEPM-replication]').click();$('allProfile').click()");
 const sepWorkbook=await until(async()=>{try{return await readFile(join(tmp,'Heimdall_SEPM_Windows_All_Draft.xlsx'))}catch{return null}});
 assert(sepWorkbook.includes(Buffer.from('Software Dependencies'))&&sepWorkbook.includes(Buffer.from('Microsoft SQL Server (SEPM)')));
 assert(sepWorkbook.includes(Buffer.from('Alternative not selected')));
 for(const width of [320,390,768,1360]){
  await call('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<800});
  await evaluate("showControls(true);$('familySelect').value='WSUS';$('familySelect').onchange();$('familyScope').value='all';$('familyScope').onchange()");
  await evaluate("document.querySelector('#wsusDB').value='external';document.querySelector('#wsusDB').onchange()");
  assert(await evaluate("familyData().some(r=>r.source==='WSUS'&&r.destination==='WSUS SQL Server'&&r.port==='1433')"));
  await evaluate("document.querySelector('#wsusDB').value='local';document.querySelector('#wsusDB').onchange();$('softwareView').click();$('softwareFind').value='Microsoft IIS';$('softwareFind').onchange()");
  assert(await evaluate("!$('softwarePanel').hidden&&$('familyGraph').hidden&&$('familyRelations').hidden&&$('softwareList').textContent.includes('Microsoft CA')&&$('softwareList').textContent.includes('WSUS')&&$('softwareList').textContent.includes('Alternative not selected')"));
  assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"),'software overlay overflow '+width);
  await evaluate("document.querySelector('#softwareReset').click();$('overviewView').click()");
  assert(await evaluate("$('softwarePanel').hidden&&!$('familyGraph').hidden&&familyData().every(r=>r.port!=='1433')"));
 }
 await evaluate(" $('softwareView').click();$('softwareFind').value='Microsoft IIS';$('softwareFind').onchange();$('softwareList').querySelector('button').click()");
 const softwareFile='Heimdall_Software_Dependencies.xlsx';
 await until(async()=> (await readdir(tmp)).includes(softwareFile));
 const softwareBytes=await readFile(join(tmp,softwareFile));
 assert(softwareBytes.includes(Buffer.from('Software Dependencies'))&&softwareBytes.includes(Buffer.from('Microsoft CA'))&&softwareBytes.includes(Buffer.from('Alternative not selected')));
 assert(!softwareBytes.includes(Buffer.from('VAR-')));
 console.log('PASS SEPM and WSUS variant changes, reverse dependency software overlay and downloads on phone and desktop');


 for(const width of [320,390,768,1360]){
  await call('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<800});
  await evaluate("optionsByFamily.clear();dbByFamily.clear();showControls(true);$('familySelect').value='CyberArk';$('familySelect').onchange();$('familyScope').value='all';$('familyScope').onchange();$('overviewView').click()");
  assert(await evaluate("familyData().some(r=>r.destination==='CyberArk Vault'&&r.port==='1858')&&familyData().every(r=>r.destination!=='CyberArk DR Vault')"));
  await evaluate("document.querySelector('[data-variant=CyberArk-dr]').click();document.querySelector('[data-variant=CyberArk-html5]').click();$('fitMap').click()");
  assert(await evaluate("familyData().some(r=>r.source==='CyberArk HTML5 Gateway'&&r.port==='3389')&&$('familyGraph').querySelector('.map-port')!==null&&document.documentElement.scrollWidth<=innerWidth"));
  await evaluate("$('familySelect').value='Keycloak / SSO';$('familySelect').onchange();$('keycloakDB').value='mssql';$('keycloakDB').onchange();document.querySelector('[data-variant=\"Keycloak / SSO-cluster\"]').click();$('fitMap').click()");
  assert(await evaluate("familyData().filter(r=>r.destination==='Microsoft SQL Server'&&r.port==='1433').length===2&&document.documentElement.scrollWidth<=innerWidth"));
  await evaluate("$('familySelect').value='Microsoft CA';$('familySelect').onchange();document.querySelector('[data-variant=\"Microsoft CA-web\"]').click();document.querySelector('[data-variant=\"Microsoft CA-remoteweb\"]').click();document.querySelector('[data-variant=\"Microsoft CA-ocsp\"]').click();$('fitMap').click()");
  assert(await evaluate("familyData().some(r=>r.source==='CA Web Enrollment'&&r.port==='135')&&familyData().some(r=>r.destination==='CA Online Responder')&&document.documentElement.scrollWidth<=innerWidth"));
 }
 console.log('PASS CyberArk, Keycloak and Microsoft CA profile selection and diagrams at 320/390/768/1360px');

 for(const width of [320,390,768,1360]){
  await call('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<800});
  await evaluate("showControls(true);$('familySelect').value='SEPM';$('familySelect').onchange();$('familyScope').value='product';$('familyScope').onchange();$('overviewView').click();showControls(false)");
  assert(await evaluate("!$('sepmProfile').hidden&&$('sepmProfile').querySelectorAll('[data-sepm-profile]').length===5&&document.documentElement.scrollWidth<=innerWidth"));
  for(const [id,expected] of [['local',0],['local-sql',0],['external',1],['external-ha',2],['external-sites',2]]){
   await evaluate("document.querySelector('[data-sepm-profile="+id+"]').click()");
   assert.equal(await evaluate("familyData().filter(r=>r.port==='1433').length"),expected);
   assert(await evaluate("familyData().every(r=>r.port!=='2638')&&document.querySelectorAll('#sepmProfile button[aria-pressed=true]').length===1&&document.documentElement.scrollWidth<=innerWidth"));
   if(id==='external-sites')assert(await evaluate("familyData().some(r=>r.source==='Peer SEPM'&&r.destination==='Peer SEPM SQL Server')&&$('familyGraph').textContent.includes('Microsoft SQL Server')"));
  }
 }
 console.log('PASS SEPM database architecture preset selection with filters hidden, five variants and mobile/desktop overflow');
 for(const width of [320,390,768,1360]){
  await call('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<800});
  for(const [k,variant,port,count] of [['GitLab','external','5432',1],['WSUS','external','1433',1],['Keycloak / SSO','mssql','1433',2],['SolarWinds','external','1433',1]]){
   await evaluate("$('familySelect').value="+JSON.stringify(k)+";$('familySelect').onchange();showControls(false)");
   await evaluate("document.querySelector('[data-db-profile='+CSS.escape("+JSON.stringify(k+'|'+variant)+")+']').click()");
   assert(await evaluate("!$('databaseProfiles').hidden&&document.documentElement.scrollWidth<=innerWidth&&$('databaseProfiles').querySelectorAll('button[aria-pressed=true]').length===1"));
   assert(await evaluate("familyData().filter(r=>r.port==="+JSON.stringify(port)+").length>="+Math.min(count,1)));
   await evaluate("selectPath(familyData().find(r=>r.port==="+JSON.stringify(port)+").id)");
   assert(await evaluate("$('connectionDetail').textContent.includes('Impact & Diagnosis')&&$('connectionDetail').textContent.includes('Interpret result')"));
  }
 }
 console.log('PASS cross-product database presets, selected-path diagnosis and viewport checks');
 for(const width of [320,390,768,1360]){
  await call('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<800});
  await evaluate("$('softwareView').click();$('softwareName').value='iis';$('softwareLookup').click()");
  assert(await evaluate("$('softwareList').textContent.includes('Matched: Microsoft IIS')&&$('softwareList').textContent.includes('Microsoft CA')&&$('softwareList').textContent.includes('What to verify for a CVE')&&document.documentElement.scrollWidth<=innerWidth"));
  await evaluate("$('softwareName').value='postgres';$('softwareLookup').click()");
  assert(await evaluate("$('softwareList').textContent.includes('AAP 2.4')&&$('softwareList').textContent.includes('AAP 2.6')"));
  await evaluate("$('softwareName').value='CVE-2099-12345';$('softwareLookup').click()");
  assert(await evaluate("$('softwareList').textContent.includes('No exact component')&&$('softwareList').querySelector('button').disabled"));
  await evaluate("$('softwareReset').click();$('overviewView').click()");
 }
 console.log('PASS component alias reverse search, version review and no-match guard on desktop/mobile');
 for(const width of [320,390,768,1360]){
  await call('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<800});
  await evaluate("$('softwareView').click();$('softwareName').value='openssl-libs';$('softwareLookup').click()");
  assert(await evaluate("$('softwareList').textContent.includes('11 host/image screening candidates')&&$('softwareList').textContent.includes('All 20 product families')&&$('softwareList').textContent.includes('not a CVE clearance')&&document.documentElement.scrollWidth<=innerWidth"));
  await evaluate("$('softwareName').value='IIS';$('softwareLookup').click()");
  assert(await evaluate("$('softwareList').textContent.includes('Product itself')&&$('softwareList').textContent.includes('Microsoft CA')&&$('softwareList').textContent.includes('0 host/image screening candidates')"));
  await evaluate("$('softwareMode').value='rpm';$('softwareName').value='synthetic-rpm-name';$('softwareMode').onchange()");
  assert(await evaluate("$('softwareList').textContent.includes('11 host/image screening candidates')&&$('softwareList').textContent.includes('synthetic-rpm-name')"));
  await evaluate("$('softwareReset').click();$('overviewView').click()");
 }
 console.log('PASS RPM host screening, IIS self-reference, all-product coverage and responsive controls');
 assert.deepEqual(pageErrors,[]);assert.deepEqual(external,[]);
 console.log('PASS fresh mobile startup, 44px controls, find paths, group scope, view switching and fit at 320/390/430px');
 console.log('PASS desktop + mobile viewport, real browser search/selection, downloaded XLSX, no external runtime requests or JS errors');
}finally{if(ws)ws.close();child.kill();await sleep(300);await rm(tmp,{recursive:true,force:true,maxRetries:3,retryDelay:100})}
