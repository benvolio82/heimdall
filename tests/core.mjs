import fs from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const catalogue=JSON.parse(fs.readFileSync(root+'src/catalogue.json','utf8'));
const frozenBytes=fs.readFileSync(root+'src/catalogue.json');
assert.equal(createHash('sha1').update('blob '+frozenBytes.length+'\0').update(frozenBytes).digest('hex'),'46b20f1ddb5ca7c6c4f8e5ab2f255b4d4073b43c','Catalogue changed during freeze');
const html=fs.readFileSync(root+'docs/index.html','utf8');
const src=html.split('<script>')[1].split('</script>')[0];
assert(catalogue.length>0);
assert(catalogue.every(r=>r.confidence==='Candidate'&&r.tenant_clearance==='Unknown'&&r.evidence.startsWith('https://')&&!r.owner));
assert(!/https?:\/\/\d{1,3}(?:\.\d{1,3}){3}\b/.test(html));
assert(!/(?:fetch\s*\(|XMLHttpRequest|WebSocket\s*\(|sendBeacon\s*\()/g.test(src),'Unexpected runtime networking');
assert(!/<(?:script|link)\b[^>]*(?:src|href)=["']https?:/i.test(html),'External runtime resources');
class El{constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.value='';this.style={};this.classList={toggle(){}};this.clientWidth=600;this.textContent='';}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}setAttribute(){}getContext(){return new Proxy({measureText:t=>({width:t.length*6})},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)})}}
const els=new Map(),doc={getElementById(id){if(!els.has(id))els.set(id,new El());return els.get(id)},createElement:t=>new El(t),querySelectorAll:()=>[],querySelector:()=>({insertBefore(){}}),createElementNS:(_,t)=>new El(t),createTextNode:t=>t};
const ctx=vm.createContext({document:doc,window:{addEventListener(){}},ResizeObserver:class{observe(){}},devicePixelRatio:1,TextEncoder,Uint8Array,DataView,Blob,console,URL,setTimeout});
vm.runInContext(src,ctx);
const run=s=>vm.runInContext(s,ctx);
// New defaults: no optional path is implied, even when all-port export is selected.
assert(run("Object.keys(variantOptions).every(k=>choiceSet(k).size===0)"));
assert(run("baseFamily('26',true,'SEPM').every(r=>r.destination!=='Peer SEPM'&&r.port!=='1433')"));
assert(run("baseFamily('26',true,'WSUS').every(r=>r.port!=='1433'&&!r.destination.includes('Upstream'))"));
assert(run("baseFamily('26',true,'Dynatrace').every(r=>!([r.source,r.destination].includes('Peer Dynatrace Managed node')))"));
assert(run("softwareDependencies(['Microsoft CA'],'26','Microsoft IIS').some(d=>d.product==='Microsoft CA'&&d.condition.startsWith('Alternative not selected'))"));
// Existing tests stress the complete reference maps, with topology switches explicitly enabled.
run("Object.entries(variantOptions).forEach(([k,opts])=>opts.forEach(([id])=>choiceSet(k).add(id)));renderFamily()");

assert.equal(run('records.length'),catalogue.length);
assert.equal(run('records.filter(eligible).length'),0);
run("$('search').value='636';redraw()");
assert(run('selected(true).length')>0);
assert(run('selected(true).every(r=>r.port==="636")'));
run("$('selectVisible').onclick()");assert(run('chosen.size')>0);
run("$('clearSelection').onclick()");assert.equal(run('chosen.size'),0);
assert.throws(()=>run("dataset([records[0],records[0]])"));
assert.throws(()=>run("normal({...records[0],confidence:'Verified'})"));
const records=run("records.filter(r=>r.destination==='AD LDAPS service')");
const b=run("workbook(records.filter(r=>r.destination==='AD LDAPS service'))");
const bytes=new Uint8Array(await b.arrayBuffer());
assert.equal(bytes[0],0x50);assert.equal(bytes[1],0x4b);
const raw=new TextDecoder().decode(bytes);
assert(raw.includes('PM Matrix')&&raw.includes('Engineering Detail')&&raw.includes('Instructions')&&raw.includes('DRAFT')&&raw.includes('Source IP/CIDR')&&raw.includes('Affected function / story')&&raw.includes('If connection fails'));
if(process.env.XLSX_TEST_PATH)fs.writeFileSync(process.env.XLSX_TEST_PATH,bytes);
assert(records.length>0);
run(" $('windowsChecklist').onclick() ");
assert.equal(run('focus'),'Windows tenant VM');
assert(run('selected().some(r=>r.port==="464")'));
assert.equal(run('chosen.size'),0);
run(" $('selectVisible').onclick(); $('rhelChecklist').onclick() ");
assert.equal(run('focus'),'RHEL tenant VM');
assert(run('chosen.size')>0);
assert(run('selected().some(r=>r.port==="464")'));
assert.equal(run('records.filter(eligible).length'),0);
assert.equal(catalogue.length,104);
assert(catalogue.every(r=>['Official product documentation','Protocol standard'].includes(r.evidence_class)&&r.evidence_scope));
assert(catalogue.filter(r=>r.evidence_class==='Protocol standard').every(r=>r.evidence.startsWith('https://www.rfc-editor.org/')));
assert(!catalogue.some(r=>['H-036','H-060','H-065','H-072','H-074','H-086'].includes(r.id)));
run(" $('aapChecklist').onclick() ");
assert.equal(run('focus'),'AAP execution node');
assert(run('selected().some(r=>r.destination==="Windows tenant VM")'));
assert(run('selected().some(r=>r.destination==="AAP private automation hub"&&r.port==="443")'));
assert(run('selected().some(r=>r.port==="27199")'));
assert(run('selected().every(r=>r.confidence==="Candidate")'));
console.log('PASS: catalogue structure, exact search, selection, validation gates, XLSX ZIP, no runtime network calls');
assert.equal(run('records.filter(r=>r.requirement==="Conditional").length'),104);
assert.equal(run('normal({...records[0],requirement:undefined}).requirement'),'Unassessed');
assert.throws(()=>run('normal({...records[0],requirement:"Invalid"})'));
run("$('requirementFilter').value='Mandatory'");assert.equal(run('selected(true).length'),0);run("$('requirementFilter').value=''");
assert.equal(run('planningGroups([{...records[0],protocol:"TCP/UDP"},{...records[0],id:"test",protocol:"TCP"}]).length'),2);
assert.equal(run('planningGroups([{...records[0],protocol:"TCP"},{...records[0],id:"test",protocol:"TCP",source_zone:"Different"}]).length'),2);
const grouped=run('workbook([{...records[0],protocol:"TCP/UDP"},{...records[0],id:"test",protocol:"TCP",requirement:"Optional"}])');
if(process.env.GROUPED_XLSX)fs.writeFileSync(process.env.GROUPED_XLSX,new Uint8Array(await grouped.arrayBuffer()));
console.log('PASS: requirement defaults, filter, exact transport grouping, zone isolation');

assert(run("$('dependencyList').children.length>2"));
assert(run("$('dependencyList').children.some(x=>x.tagName==='BUTTON')"));
run("$('dependencyList').children.find(x=>x.tagName==='BUTTON').onclick()");
assert.notEqual(run('focus'),'AAP execution node');
console.log('PASS: dependency list renders and peer navigation updates focus');

// Impact is a read-only hypothesis, independent of visible connection filters.
assert(run("impactPaths(records,'AAP PostgreSQL').incoming.some(r=>r.id==='H-054')"));
assert(run("impactPaths(records,'AAP PostgreSQL').paths.some(p=>p.client==='API client'&&p.via==='AAP platform gateway')"));
assert(run("impactPaths(records,'AAP PostgreSQL').paths.every(p=>p.unconfirmed)"));
assert.equal(run("impactPaths([], 'AAP PostgreSQL').paths.length"),0);
assert.equal(run("impactPaths(records,'missing').incoming.length"),0);
const fixture=[
 {id:'f1',source:'Middle',source_zone:'A',destination:'Target',destination_zone:'T'},
 {id:'f2',source:'Middle',source_zone:'A',destination:'Target',destination_zone:'T'},
 {id:'f3',source:'Caller',source_zone:'C',destination:'Middle',destination_zone:'A'},
 {id:'f4',source:'Caller',source_zone:'C',destination:'Middle',destination_zone:'A'},
 {id:'f5',source:'Wrong zone',source_zone:'D',destination:'Middle',destination_zone:'B'},
 {id:'f6',source:'Target',source_zone:'T',destination:'Middle',destination_zone:'A'},
 {id:'f7',source:'Middle',source_zone:'A',destination:'Middle',destination_zone:'A'}
];
ctx.fixture=fixture;
assert.equal(run("impactPaths(fixture,'Target').incoming.length"),2);
assert.equal(run("impactPaths(fixture,'Target').outgoing.length"),1);
assert.equal(run("impactPaths(fixture,'Target').paths.length"),1);
assert.equal(run("impactPaths(fixture,'Target').paths[0].client"),'Caller');
assert.equal(run("impactPaths(fixture,'Target').paths[0].first.length"),2);
assert.equal(run("impactPaths(fixture,'Target').paths[0].second.length"),2);
assert.equal(run("impactPaths(fixture,'Target').paths[0].unconfirmed"),false);
assert.equal(run("impactPaths(fixture,'Target',0).capped"),true);
assert.equal(run("impactPaths([{...fixture[0],source_zone:''},{...fixture[2],destination_zone:''}],'Target').paths[0].unconfirmed"),true);
assert.equal(run("impactPaths([{...fixture[0],source_zone:''},fixture[2]],'Target').paths.length"),0);
run("focus='AAP PostgreSQL';$('search').value='unrelated';$('impactPanel').open=true;redraw()");
assert.equal(run("$('impactFocus').textContent"),'AAP PostgreSQL');
assert(run("$('impactResults').children.length>=4"));
assert.equal(run("records.length"),104);
console.log('PASS: impact incoming/outgoing, two-step paths, deduplication, cycle and zone isolation, unknown-zone caveat, empty/capped results, filter independence');

// Export all is independent of focus, filtered results and chosen rows.
run("$('search').value='636';$('status').value='';redraw();chosen.clear();$('selectVisible').onclick()");
assert.equal(run('chosen.size'),5);
assert.equal(run("$('draftAll').textContent"),'Export all 104 rules (Excel)');
assert.equal(run("$('draftAll').disabled"),false);
run('globalThis.exported=[];exportDraft=(rs,filename)=>exported.push({ids:rs.map(r=>r.id),filename});$("draftAll").onclick();$("draft").onclick()');
assert.equal(run('exported[0].ids.length'),104);
assert.equal(run('new Set(exported[0].ids).size'),104);
assert.equal(run('exported[1].ids.length'),5);
assert.equal(run('chosen.size'),5);
assert.equal(run('records.filter(eligible).length'),0);
run('records=[];redraw()');
assert.equal(run("$('draftAll').disabled"),true);
assert.equal(run("$('draft').disabled"),true);
console.log('PASS: export all ignores filters, preserves selections and disables for empty packs');

// Use-case metadata is generic reference guidance, never approval or new connectivity.
run("records=dataset(example);chosen.clear();$('search').value='';redraw()");
assert.equal(run("records.filter(r=>useCases(r).includes('Unclassified (local)')).length"),0);
for(const label of ['VM Creation','Day-2','Platform Operations','Supporting Services'])assert(run(`records.some(r=>useCases(r).includes(${JSON.stringify(label)}))`));
assert.equal(run("useCases({...records[0],destination:'Changed endpoint'})[0]"),'Unclassified (local)');
assert.equal(run("errorExamples({...records[0],destination:'Changed endpoint'}).some(x=>x.label.includes('NXDOMAIN'))"),false);
assert.equal(run("records.filter(r=>searchConnection(r,'Windows tenant VM NXDOMAIN')).map(r=>r.id).join(',')"),'H-001');
assert.equal(run("records.filter(r=>searchConnection(r,'AAP execution node WinRM Read timed out')).map(r=>r.id).join(',')"),'H-030,H-031');
assert.equal(run("records.filter(r=>searchConnection(r,'RHEL tenant VM SSH connection timed out')).map(r=>r.id).join(',')"),'H-032');
assert.equal(run("records.filter(r=>searchConnection(r,'GitLab Runner x509')).map(r=>r.id).join(',')"),'H-061');
assert.equal(run("records.filter(r=>searchConnection(r,'18456')).map(r=>r.id).join(',')"),'H-125');
assert(run("diagnosis(records.find(r=>r.id==='H-001'),'NXDOMAIN').check.includes('configured resolver')"));
assert(run("diagnosis(records.find(r=>r.id==='H-032'),'Connection timed out').meaning.includes('not proof')"));
assert(run("diagnosis(records.find(r=>r.id==='H-002')).check.includes('TCP reachability does not test UDP')"));
assert.equal(run("errorExamples(records.find(r=>r.id==='H-002')).length"),0);
assert.equal(run("records.filter(r=>searchConnection(r,'636')).length"),5);
assert.equal(run("planningGroups(records).length"),112);
assert.equal(run("records.filter(eligible).length"),0);
assert.equal(run("searchConnection(records[0],'!!!')"),false);
run("$('search').value='Windows tenant VM NXDOMAIN';$('search').oninput()");
assert.equal(run('view'),'impact');
if(process.env.ALL_RULES_XLSX)fs.writeFileSync(process.env.ALL_RULES_XLSX,new Uint8Array(await run('workbook(records)').arrayBuffer()));
if(process.env.MIXED_RULES_XLSX)fs.writeFileSync(process.env.MIXED_RULES_XLSX,new Uint8Array(await run('workbook([records[0],{...records[0],id:"local-mixed",protocol:"TCP"}])').arrayBuffer()));
console.log('PASS: all 104 labels, context-bound error lookup, product plus error search, diagnosis checks, exact numeric ports, 112 groups, unchanged eligibility');

run("focus='AAP execution node';redraw();$('familyScope').value='product';renderFamily()");
assert.equal(run("$('familySelect').value"),'AAP');
assert(run("familyData().some(r=>r.id==='H-051')"));
assert(run("familyData().some(r=>r.id==='H-054')"));
const productCount=run('familyData().length');
run("$('familyScope').value='deployment';enabledBaseline.add('H-028');renderFamily()");
assert.equal(run('familyData().length'),productCount+8);
assert(run("familyData().some(r=>r.source==='AAP PostgreSQL'&&r.destination==='RHEL Apache-backed repository'&&r.port==='443')"));
assert.equal(run('familyData().filter(eligible).length'),0);
assert(run("familyData().filter(r=>r.id.includes('@')).every(r=>!useCases(r).includes('Unclassified (local)'))"));
assert.equal(run("useCases({...familyData().find(r=>r.id.includes('@'))})[0]"),'Unclassified (local)');
run("$('familySelect').value='Dynatrace';renderFamily()");
assert.equal(run('familyData().length'),47);
console.log('PASS: family selection, scoped baseline inheritance, direction and eligibility');

run("$('familySelect').value='AAP';resetLayers();$('layerView').value='platform';renderFamily()");
assert.equal(run('familyData().length'),0);
run("enabledBaseline.add('H-011');renderFamily()");
assert.equal(run('familyData().length'),8);
assert.equal(run('planningGroups(familyData()).length'),16);
assert(run("familyData().every(r=>r.destination==='DNS resolver')"));
run("baselineIds.forEach(id=>enabledBaseline.add(id));$('vmRole').value='AAP PostgreSQL';renderFamily()");
assert.equal(run('familyData().length'),24);
assert(run("familyData().every(r=>r.confidence==='Candidate'&&!eligible(r)&&r.tenant_clearance==='Unknown')"));
const scopedVM=new Uint8Array(await run("workbook(familyData())").arrayBuffer());
assert(new TextDecoder().decode(scopedVM).includes('Platform · Identity'));
if(process.env.VM_EXPORT)fs.writeFileSync(process.env.VM_EXPORT,scopedVM);
run("$('clearLayers').onclick()");
assert.equal(run('familyData().length'),21);
console.log('PASS independent DNS, layer reset, VM scope and draft service labels');

run("$('version').value='24';$('familyScope').value='product';renderFamily()");
assert.equal(run('familyData().length'),14);
assert(run("familyData().some(r=>r.source==='API client'&&r.destination==='AAP automation controller'&&r.port==='443')"));
run("$('familyScope').value='deployment';$('vmRole').value='AAP PostgreSQL';enabledBaseline.add('H-011');renderFamily()");
assert.equal(run('familyData().length'),4);
run("const rpm=tagProfile('24',true),container=tagProfile('26',true),both=[...rpm,...container]");
assert.equal(run('rpm.length'),167);
assert.equal(run('container.length'),226);
assert(run("rpm.every(r=>!JSON.stringify(r).match(/AAP Redis|platform gateway|844[345]/))"));
assert(run("container.some(r=>r.port==='16379')"));
assert(run("both.every(r=>!eligible(r)&&r.evidence.startsWith('https://'))"));
assert.equal(run('planningGroups(both).length'),run('planningGroups(rpm).length+planningGroups(container).length'));
assert.equal(run('familyData().length'),4);
for(const key of ['rpm','container','both']){
 const buf=new Uint8Array(await run('workbook('+key+')').arrayBuffer());
 const xml=new TextDecoder().decode(buf);
 assert(xml.includes('Master Matrix')&&xml.includes('DRAFT — not approved'));
 assert.equal(xml.includes('AAP 2.4 · RPM'),key!=='container');
 assert.equal(xml.includes('AAP 2.6 · Containerised'),key!=='rpm');
 if(process.env.PROFILE_DIR)fs.writeFileSync(process.env.PROFILE_DIR+'/'+key+'.xlsx',buf);
 console.log(key,run('planningGroups('+key+').length'),'draft matrix rows');
}

const expectedFlows={'Dynatrace':45,'Nutanix':12,'OpenShift':13,'Tenable':14,'GitLab':6,'Carbon Black':1,'ServiceNow':3,'Splunk':3,'WSUS':2,'SEPM':2,'SolarWinds':3,'NetBackup':3};
for(const k of run('Object.keys(deployments)')){
 run("$('familySelect').value="+JSON.stringify(k)+";$('familyScope').value='all';renderFamily()");
 assert.equal(run("rolesFor(baseFamily()).length"),run("deployments[familyKey()].length")-(k==='GitLab'?1:0)+(['SolarWinds','WSUS'].includes(k)?1:0),k);
 assert(run("familyData().every(r=>r.evidence.startsWith('https://')&&!eligible(r))"),k);
 assert(run("familyData().filter(r=>inheritedReference.has(r)).every(r=>r.source!==r.destination&&r.requirement==='Conditional')"),k);
 const added=run("familyData().filter(r=>r.id.startsWith('FLOW-'))");
 assert.equal(added.length,expectedFlows[k],k);
 assert.equal(new Set(added.map(x=>x.id)).size,added.length);
 assert(added.every(r=>r.source!==r.destination&&r.requirement==='Conditional'&&r.tenant_clearance==='Unknown'&&r.story&&new URL(r.evidence).protocol==='https:'));
 const count=run('planningGroups(familyData()).length');
 const n=run('familyData().filter(r=>inheritedReference.has(r)).length');
 assert(n>0,k);
 run("$('familyScope').value='deployment';$('vmRole').value=rolesFor(baseFamily())[0];$('layerView').value='platform';renderFamily()");
 assert.equal(run('familyData().length'),0,k);
 assert.equal(run("planningGroups(tagProfile('26',true)).length"),count,k);
 const buf=new Uint8Array(await run("workbook(tagProfile('26',true))").arrayBuffer());
 assert(new TextDecoder().decode(buf).includes('Master Matrix'));
 const exported=new TextDecoder().decode(buf);
 assert(added.every(r=>exported.includes(r.id)&&exported.includes(r.purpose)&&exported.includes(r.story)),k);
 if(process.env.PROFILE_DIR)fs.writeFileSync(process.env.PROFILE_DIR+'/'+k+'.xlsx',buf);
 console.log(k,run('hostType()'),n,'platform paths',count,'matrix rows');
}
run("$('familySelect').value='GitLab';$('familyScope').value='all';renderFamily()");
assert(run("familyData().some(r=>r.source==='GitLab Runner'&&r.destination==='GitLab'&&r.port==='443')"));
assert.equal(run("$('gitlabDB').value"),'bundled');
assert(run("familyData().filter(r=>r.destination==='DNS resolver').length===5"));
assert(run("familyData().every(r=>![r.source,r.destination].includes('GitLab PostgreSQL'))"));
const bundled=Buffer.from(await run("workbook(tagProfile('26',true))").arrayBuffer());
assert(bundled.includes(Buffer.from('Bundled PostgreSQL')));
assert(!bundled.includes(Buffer.from('GitLab PostgreSQL')));
run("$('gitlabDB').value='external';$('gitlabDB').onchange()");
assert(run("familyData().filter(r=>r.destination==='DNS resolver').length===6"));
for(const [source,dest,port] of [['GitLab','GitLab PostgreSQL','5432'],['GitLab','GitLab Redis','6379'],['GitLab Sidekiq','GitLab PostgreSQL','5432'],['GitLab Sidekiq','GitLab Redis','6379'],['GitLab Sidekiq','GitLab Gitaly','8075']]){
 assert(run(`familyData().some(r=>r.source===${JSON.stringify(source)}&&r.destination===${JSON.stringify(dest)}&&r.port===${JSON.stringify(port)}&&r.requirement==='Conditional'&&!eligible(r))`));
}
assert(run("familyData().some(r=>r.source==='GitLab Runner'&&r.destination==='RHEL Apache-backed repository')"));
run("$('gitlabDB').value='bundled';$('gitlabDB').onchange()");
assert(run("familyData().every(r=>![r.source,r.destination].includes('GitLab PostgreSQL'))"));
run("$('familySelect').value='Carbon Black';renderFamily()");
assert(run("familyData().some(r=>r.source.endsWith('minion')&&r.destination.endsWith('primary')&&r.port==='5002')"));
assert(!run("familyData().some(r=>r.source.endsWith('primary')&&r.port==='5002')"));
run("$('familySelect').value='Dynatrace';renderFamily()");
assert(run("familyData().filter(r=>r.port==='9999'&&r.source==='Dynatrace OneAgent').length===1"));
assert(!run("familyData().some(r=>r.source==='Dynatrace OneAgent'&&inheritedReference.has(r))"));
run("$('familySelect').value='ServiceNow';renderFamily()");
assert(run("familyData().some(r=>r.destination==='WSUS')&&!familyData().some(r=>r.destination.includes('repository'))"));
run("$('hostType').value='RHEL';$('hostType').onchange()");
assert(run("!familyData().some(r=>r.destination==='WSUS')&&familyData().some(r=>r.destination.includes('repository'))"));
for(const [name,from,to,port,protocol] of [
 ['Nutanix','Nutanix Calm','Windows guest','5986','TCP'],
 ['Nutanix','Nutanix Prism Element CVM','Nutanix Prism Central','9440','TCP'],
 ['Tenable','Tenable Security Center','Nessus Manager','8834','TCP'],
 ['Tenable','Tenable Sensor Proxy','Tenable Security Center','8837','TCP'],
 ['OpenShift','OpenShift node','Peer OpenShift node','6081','UDP'],
 ['OpenShift','OpenShift API load balancer','OpenShift control plane','22623','TCP'],
 ['Dynatrace','Monitored network device','Dynatrace ActiveGate','162','UDP'],
 ['Dynatrace','Dynatrace ActiveGate','Monitored network device','161','UDP']]){
 const flows=run('functionalExtensions('+JSON.stringify(name)+')');
 assert(flows.some(r=>r.source===from&&r.destination===to&&r.port===port&&r.protocol===protocol),name);
}
assert(run(`functionalExtensions('Dynatrace').filter(r=>r.story==='Cluster internal').every(r=>r.source.includes('Managed')&&r.destination.includes('Managed'))`));
assert(run(`functionalExtensions('OpenShift').filter(r=>r.port==='22623').every(r=>r.source.startsWith('OpenShift'))`));
assert(run("rpm.some(r=>r.port==='636'&&r.source==='AAP automation controller'&&r.destination==='AD LDAPS service')"));
assert(run("container.some(r=>r.port==='636'&&r.source==='AAP platform gateway'&&r.destination==='AD LDAPS service')"));
run("setExplorer('pair');$('version').value='26';choosePair('AAP','GitLab')");
assert.equal(run("planRows().length"),3);
assert(run("planRows().every(r=>!eligible(r)&&r.evidence.startsWith('https://')&&r.requirement==='Conditional')"));
assert.equal(run("$('direction').value='forward';planRows()[0].source"),'AAP automation controller');
assert.equal(run("$('direction').value='reverse';planRows().length"),2);
assert.equal(run("$('version').value='24';planRows().every(r=>r.destination==='AAP automation controller')"),true);
assert.equal(run("choosePair('GitLab','CyberArk');planRows().length"),0);
run("setExplorer('plan');$('includeFunctional').checked=true;categories.forEach(x=>serviceLayers.add(x));products.forEach(x=>planProducts.add(x))");
for(const v of ['24','26']){
 run("$('version').value='"+v+"';renderFamily()");
 assert(run("latestMapRows.every(r=>!eligible(r)&&profileOf.has(r))"));
 assert.equal(run("latestMapRows.filter(r=>integrationMeta.has(r)).length"),10);
 assert(run("latestMapRows.filter(r=>inheritedReference.has(r)).length>800"));
 assert(run("latestMapRows.some(r=>r.source==='GitLab Runner'&&r.destination==='DNS resolver')"));
 assert(run("latestMapRows.some(r=>r.source==='AAP execution node'&&r.destination==='DNS resolver')"));
 assert(run("latestMapRows.some(r=>r.source==='GitLab Runner'&&r.destination==='GitLab')"));
 assert(run("latestMapRows.every(r=>![r.source,r.destination].includes('GitLab PostgreSQL'))"));
 assert(run("latestMapRows.some(r=>r.source==='AAP platform gateway')") === (v==='26'));
}
console.log('PASS integration direction, both profiles, architecture overlays and candidate isolation');
for(const v of ['24','26']){
 run("$('version').value='"+v+"';setExplorer('vm')");
 const check=code=>run('(()=>{const p=vmPlan(),rs=latestMapRows,report=vmReports.get(rs);'+code+'})()');
 assert.equal(check('return p.hosts.length'),v==='24'?6:8);
 assert(check('return rs.every(r=>r.source!==r.destination&&!eligible(r))'));
 assert(check('return rs.filter(r=>inheritedReference.has(r)).length===2*p.hosts.length'));
 assert.equal(check('return rs.some(r=>r.purpose.includes("AAP platform gateway"))'),v==='26');
 assert(check('return report.review.length===0'));
 check("const c=p.hosts.find(h=>h.roles.has('AAP automation controller')),db=p.hosts.find(h=>h.roles.has('AAP PostgreSQL'));p.active=c.n;c.roles.add('AAP PostgreSQL');p.hosts.splice(p.hosts.indexOf(db),1);renderFamily()");
 assert(check("return report.review.some(x=>x[1].includes('controller → AAP PostgreSQL'))"));
 assert(check("return rs.filter(r=>r.destination==='DNS resolver').length===p.hosts.length"));
 run("$('vmCopy').onclick();selectedVM().profile=vmProfiles.length-1;vmProfiles.at(-1).ids.add(20);renderFamily()");
 assert(check("return rs.some(r=>r.source.includes('SolarWinds')&&r.destination===vmName(p.active))"));
 assert(check("return !vmProfiles[1].ids.has(20)"));
 run("$('vmAdd').onclick();selectedVM().roles.add('AAP automation controller');vmPlan().extras=true;renderFamily()");
 assert(check("return rs.some(r=>r.source===vmName(p.active)&&r.port==='5432')"));
 assert(check('return new Set(rs.map(r=>r.id)).size===rs.length'));
 assert(check("return rs.every(r=>r.source!==r.destination)"));
 const wb=Buffer.from(await run('workbook(latestMapRows)').arrayBuffer());
 for(const name of ['VM Inventory','Placement Review','Same VM','Master Matrix','SolarWinds','VM01'])assert(wb.includes(Buffer.from(name)),name);
 if(process.env.VM_CHECK_DIR)fs.writeFileSync(process.env.VM_CHECK_DIR+'/vm'+v+'.xlsx',wb);
 check("for(const h of p.hosts)h.roles.delete('AAP PostgreSQL');renderFamily()");
 assert(check("return report.missing.includes('AAP PostgreSQL')&&!rs.some(r=>r.destination==='AAP PostgreSQL')"));
}
run("$('version').value='24';renderFamily()");
assert(!run("vmPlan().roles.includes('AAP platform gateway')"));
assert.throws(()=>run("importProfile(JSON.stringify({format:'heimdall-rhel-v1',services:[99999]}))"));
run("importProfile(profileFile(2))");
assert(run("selectedVM().profile>=3&&vmProfiles[selectedVM().profile].ids.has(28)"));
console.log('PASS VM placement, replicas, same-host review, per-host baseline, inbound service direction, workbook and version isolation');
// Display names must not change canonical endpoints, ports, lineage or rule IDs.
for(const [id,side,label] of [['H-003','source','Carbon Black EDR Sensor (Agent)'],['H-004','source','SEP Client (Agent)'],['H-006','source','Nessus Agent'],['H-007','source','Splunk Universal Forwarder (Agent)'],['H-018','source','Splunk Universal Forwarder (Agent)'],['H-130','source','Dynatrace OneAgent (Agent)'],['H-134','destination','Veritas NetBackup Client (Agent)'],['H-136','source','Veritas NetBackup Client (Agent)']]){
 const r=run('records.find(r=>r.id==='+JSON.stringify(id)+')');
 assert.deepEqual(JSON.parse(JSON.stringify(run('agentFor(records.find(r=>r.id==='+JSON.stringify(id)+'))'))),{side,label});
 assert(run('endpointLabel(records.find(r=>r.id==='+JSON.stringify(id)+'),'+JSON.stringify(side)+')').includes(label));
 assert.equal(r[side],catalogue.find(x=>x.id===id)[side]);
}
assert.equal(run("roleLabel('NetBackup')"),'Veritas NetBackup');
assert.equal(run("agentFor(records.find(r=>r.id==='H-001'))"),null);
assert.equal(run("agentFor({...records.find(r=>r.id==='H-007'),port:'1234'})"),null);
run("explorer='single';$('familySelect').value='Splunk';$('familyScope').value='all';renderFamily()");
assert(run("familyData().filter(r=>inheritedReference.has(r)).some(r=>agentFor(r)?.label==='SEP Client (Agent)')"));
const namesWorkbook=new TextDecoder().decode(await run("workbook(records.filter(r=>['H-007','H-134'].includes(r.id)))").arrayBuffer());
assert(namesWorkbook.includes('Splunk Universal Forwarder (Agent)')&&namesWorkbook.includes('Veritas NetBackup Client (Agent)')&&namesWorkbook.includes('Windows tenant VM'));
console.log('PASS agent display aliases, canonical endpoints, reference-only annotations and Excel');

run("builtIn=false;records=[];resetLayers();renderFamily()");
assert.equal(run("familyData().length"),0);
assert.equal(run("planRows().length"),0);
assert.equal(run("vmRows('26').length"),0);

// Re-open the public reference in isolation and verify default + conditional topology rules.
run("builtIn=true;records=dataset(example);explorer='single';optionsByFamily.clear();dbByFamily.clear();$('familyScope').value='all';$('familySelect').value='SEPM';renderFamily()");
assert(run("familyData().every(r=>r.port!=='1433'&&r.destination!=='Peer SEPM'&&r.source!=='SEPM secondary')"));
run("dbByFamily.set('SEPM','external');renderFamily()");
assert(run("familyData().filter(r=>r.destination==='SEPM SQL Server'&&r.port==='1433').length===1"));
assert(run("familyData().some(r=>r.source==='SEPM SQL Server'&&r.destination==='DNS resolver')"));
run("choiceSet('SEPM').add('ha');renderFamily()");
assert(run("familyData().filter(r=>r.destination==='SEPM SQL Server'&&r.port==='1433').length===2"));
assert(run("familyData().some(r=>r.destination==='SEPM secondary'&&r.port==='8014')"));
assert(run("familyData().every(r=>r.destination!=='Peer SEPM')"));
run("choiceSet('SEPM').add('replication');renderFamily()");
assert(run("familyData().some(r=>r.destination==='Peer SEPM'&&r.port==='8443')"));
assert.equal(run("roleLabel('Peer SEPM')"),'SEPM Replication Partner (optional)');
run("choiceSet('SEPM').delete('replication');renderFamily()");
const sepmRows=run("tagProfile('26',true)");
assert(sepmRows.every(r=>r.destination!=='Peer SEPM'&&r.source!=='Peer SEPM'));
const sepmBlob=Buffer.from(await run("workbook(tagProfile('26',true))").arrayBuffer());
assert(sepmBlob.includes(Buffer.from('Software Dependencies'))&&sepmBlob.includes(Buffer.from('Microsoft SQL Server (SEPM)'))&&sepmBlob.includes(Buffer.from('Alternative not selected')));
if(process.env.VARIANT_DIR)fs.writeFileSync(process.env.VARIANT_DIR+'/sepm.xlsx',sepmBlob);
run("$('familySelect').value='WSUS';dbByFamily.set('WSUS','external');renderFamily()");
assert(run("familyData().some(r=>r.destination==='WSUS SQL Server'&&r.port==='1433')"));
assert(run("familyData().every(r=>r.destination!=='Upstream WSUS')"));
run("choiceSet('WSUS').add('upstream');renderFamily()");
assert(run("familyData().some(r=>r.destination==='Upstream WSUS'&&r.port==='8531')"));
for(const mode of ['local','local-sql']){
 run("dbByFamily.set('WSUS',"+JSON.stringify(mode)+");renderFamily()");
 assert(run("familyData().every(r=>r.destination!=='WSUS SQL Server'&&r.source!=='WSUS SQL Server')"));
}
run("$('familySelect').value='Microsoft CA';renderFamily()");
assert.equal(run("familyData().length"),0);
assert(run("softwareDependencies(['Microsoft CA']).some(d=>d.component==='Microsoft IIS'&&d.condition.startsWith('Alternative not selected'))"));
run("choiceSet('Microsoft CA').add('web');renderFamily()");
assert(run("familyData().some(r=>r.destination==='CA Web Enrollment'&&r.port==='443')"));
assert(run("softwareDependencies(['Microsoft CA']).some(d=>d.component==='Microsoft IIS'&&d.condition.startsWith('Applicable reference'))"));
assert(run("familyData().every(r=>!r.destination.includes('Root CA'))"));
assert(run("softwareDependencies([], '26','Microsoft IIS').some(d=>d.product==='WSUS')"));
assert(run("softwareDependencies([], '26','Microsoft IIS').some(d=>d.product==='SolarWinds')"));
assert(run("softwareDependencies([], '26','Microsoft SQL Server').some(d=>d.product==='Keycloak / SSO')"));
assert(run("softwareDependencies(['AAP'],'24').every(d=>d.version!=='26')"));
assert(run("softwareDependencies(['AAP'],'26').some(d=>d.component==='Podman')"));
assert(run("Object.keys(familyPatterns).every(k=>sw.some(d=>d.product===k))"));
assert(run("sw.every(d=>d.url.startsWith('https://')&&!('port' in d))"));
run("let softwareOnly=[];softwareForExport.set(softwareOnly,softwareDependencies([],'26','Microsoft IIS'));");
const softwareBlob=Buffer.from(await run("workbook(softwareOnly)").arrayBuffer());
assert(softwareBlob.includes(Buffer.from('Software Dependencies'))&&softwareBlob.includes(Buffer.from('Microsoft IIS')));
if(process.env.VARIANT_DIR)fs.writeFileSync(process.env.VARIANT_DIR+'/software.xlsx',softwareBlob);
run("explorer='plan';planProducts.clear();planProducts.add('SEPM');planProducts.add('WSUS');$('includeFunctional').checked=true;serviceLayers.clear()");
assert(run("planRows().some(r=>r.source==='SEPM secondary'&&r.destination==='SEPM SQL Server')"));
assert(run("planRows().every(r=>r.destination!=='Peer SEPM'&&r.destination!=='WSUS SQL Server')"));
assert(run("records.length===104&&records.every(r=>!eligible(r))"));
console.log('PASS opt-in database, HA, replication, WSUS, CA enrollment, software evidence, separate workbook and architecture scope');
// Identity and PKI profile isolation: protected roles never inherit generic agent rules.
run("explorer='single';optionsByFamily.clear();dbByFamily.clear();$('familySelect').value='CyberArk';$('familyScope').value='all';renderFamily()");
assert(run("familyData().filter(r=>r.destination==='CyberArk Vault'&&r.port==='1858').length===3"));
assert(run("familyData().every(r=>!['CyberArk DR Vault','CyberArk CCP','CyberArk PTA','CyberArk HTML5 Gateway'].some(n=>[r.source,r.destination].includes(n)))"));
run("for(const [id] of variantOptions.CyberArk)choiceSet('CyberArk').add(id);renderFamily()");
assert(run("familyData().some(r=>r.source==='CyberArk HTML5 Gateway'&&r.destination==='CyberArk PSM'&&r.port==='3389')"));
assert(run("familyData().some(r=>r.source==='CyberArk DR Vault'&&r.destination==='CyberArk Vault'&&r.port==='1858')"));
assert(run("familyData().filter(r=>inheritedReference.has(r)).every(r=>!['CyberArk Vault','CyberArk DR Vault','CyberArk HTML5 Gateway','CyberArk PTA'].some(n=>[r.source,r.destination].includes(n)))"));
assert(run("softwareDependencies([], '26','Microsoft IIS').some(d=>d.product==='CyberArk')"));
const pamBlob=Buffer.from(await run("workbook(tagProfile('26',true))").arrayBuffer());
if(process.env.VARIANT_DIR)fs.writeFileSync(process.env.VARIANT_DIR+'/cyberark.xlsx',pamBlob);
run("$('familySelect').value='Keycloak / SSO';renderFamily()");
assert(run("familyData().some(r=>r.destination==='Keycloak server'&&r.port==='8443')&&familyData().every(r=>!['1433','5432','7800','57800','9000'].includes(r.port)||inheritedReference.has(r))"));
run("dbByFamily.set('Keycloak / SSO','postgres');choiceSet('Keycloak / SSO').add('cluster');choiceSet('Keycloak / SSO').add('proxy');renderFamily()");
assert(run("familyData().filter(r=>r.destination==='Keycloak PostgreSQL'&&r.port==='5432').length===2"));
assert(run("familyData().filter(r=>['7800','57800'].includes(r.port)).length===4"));
assert(run("familyData().every(r=>!(r.source==='SSO client'&&r.destination==='Keycloak server'))"));
run("dbByFamily.set('Keycloak / SSO','mssql');choiceSet('Keycloak / SSO').add('edge');choiceSet('Keycloak / SSO').add('metrics');renderFamily()");
assert(run("familyData().filter(r=>r.destination==='Microsoft SQL Server'&&r.port==='1433').length===2&&familyData().every(r=>r.port!=='5432')"));
assert(run("familyData().filter(r=>r.source==='Keycloak reverse proxy'&&r.port==='8080').length===2"));
assert(run("familyData().filter(r=>r.port==='9000').every(r=>r.source==='Private monitoring scraper')"));
assert(run("softwareDependencies(['Keycloak / SSO']).some(d=>d.component==='Microsoft SQL Server'&&d.condition.startsWith('Applicable reference'))"));
const ssoBlob=Buffer.from(await run("workbook(tagProfile('26',true))").arrayBuffer());
if(process.env.VARIANT_DIR)fs.writeFileSync(process.env.VARIANT_DIR+'/keycloak.xlsx',ssoBlob);
run("$('familySelect').value='Microsoft CA';choiceSet('Microsoft CA').add('remoteweb');renderFamily()");
assert.equal(run("familyData().length"),0);
run("for(const id of ['web','cdp','ocsp'])choiceSet('Microsoft CA').add(id);renderFamily()");
assert(run("familyData().some(r=>r.source==='CA Web Enrollment'&&r.destination==='Microsoft CA Issuing CA'&&r.port==='135')"));
assert(run("familyData().some(r=>r.destination==='CA Online Responder'&&r.port==='80')"));
assert(run("familyData().every(r=>!r.source.includes('Root CA')&&!r.destination.includes('Root CA'))"));
const caBlob=Buffer.from(await run("workbook(tagProfile('26',true))").arrayBuffer());
if(process.env.VARIANT_DIR)fs.writeFileSync(process.env.VARIANT_DIR+'/ca.xlsx',caBlob);
assert(run("records.length===104&&records.every(r=>!eligible(r))"));
console.log('PASS CyberArk hardened-role isolation, Keycloak database/cluster/proxy/metrics alternatives, CA publishing and remote enrollment, Excel drafts');
// The always-visible database presets are distinct from firewall paths and never infer SQL HA.
run("explorer='single';$('familySelect').value='SEPM';$('familyScope').value='all';optionsByFamily.clear();dbByFamily.clear();renderFamily()");
assert(run("!$('sepmProfile').hidden&&familyData().every(r=>r.port!=='2638'&&r.port!=='1433')"));
for(const [mode,index] of [['local',0],['local-sql',1],['external',2],['external',3],['external',4]]){
 run("$('sepmProfile').children[1].children["+index+"].onclick()");
 assert.equal(run("dbPlacement('SEPM')"),mode);
 const expected=index<2?0:index===2?1:2;
 assert.equal(run("familyData().filter(r=>r.port==='1433'&&['SEPM SQL Server','Peer SEPM SQL Server'].includes(r.destination)).length"),expected);
 assert(run("familyData().every(r=>r.port!=='2638')"));
 assert.equal(run("familyData().some(r=>r.destination==='Peer SEPM SQL Server')"),index===4);
 assert.equal(run("familyData().some(r=>r.source==='SEPM secondary'&&r.destination==='SEPM SQL Server')"),index===3);
 assert.equal(run("familyData().some(r=>r.destination==='Peer SEPM'&&r.port==='8443')"),index===4);
 assert.equal(run("softwareDependencies(['SEPM']).filter(d=>d.component==='Microsoft SQL Server'&&d.condition.startsWith('Applicable reference')).length"),index===4?2:1);
 const bytes=Buffer.from(await run("workbook(tagProfile('26',true))").arrayBuffer());
 assert(bytes.includes(Buffer.from('SEPM database placement')));
 if(process.env.VARIANT_DIR)fs.writeFileSync(process.env.VARIANT_DIR+'/sepm-profile-'+index+'.xlsx',bytes);
}
run("explorer='plan';planProducts.clear();planProducts.add('SEPM');$('includeFunctional').checked=true;serviceLayers.clear();renderFamily()");
assert(run("!$('sepmProfile').hidden&&planRows().some(r=>r.source==='Peer SEPM'&&r.destination==='Peer SEPM SQL Server'&&r.port==='1433')"));
run("$('sepmProfile').children[1].children[1].onclick()");
assert(run("planRows().every(r=>r.port!=='1433'&&r.port!=='2638'&&r.destination!=='Peer SEPM')"));
run("builtIn=false;records=[];resetLayers();renderFamily()");
assert(run("$('sepmProfile').hidden&&familyData().length===0"));
console.log('PASS SEPM five database architecture presets, separate site database, no local firewall rules, architecture scope and imported-pack isolation');
// Cross-product database placement and immutable export context.
run("builtIn=true;records=JSON.parse(JSON.stringify(publicById.size?[...publicById.values()]:[]));explorer='single';optionsByFamily.clear();dbByFamily.clear();$('familyScope').value='product';$('familySelect').value='GitLab';renderFamily()");
for(const [k,modes,port,expected] of [['GitLab',['bundled','external'],'5432',[0,1]],['WSUS',['local','local-sql','external'],'1433',[0,0,1]],['Keycloak / SSO',['local','postgres','mssql'],'1433',[0,0,1]],['SolarWinds',['external'],'1433',[1]]]){
 run("$('familySelect').value="+JSON.stringify(k)+";renderFamily()");
 assert(run("!$('databaseProfiles').hidden"));
 for(let i=0;i<modes.length;i++){
  run("$('databaseProfiles').children[0].children[1].children["+i+"].onclick()");
  const count=run("familyData().filter(r=>r.port==="+JSON.stringify(port)+").length");
  assert(expected[i]?count>=expected[i]:count===0,k+' '+modes[i]+' SQL paths');
  if(k==='GitLab')assert(run("softwareDependencies(['GitLab']).filter(d=>d.component==='PostgreSQL'&&d.condition.startsWith('Applicable reference')).length===1"));
 }
}
run("explorer='plan';planProducts.clear();for(const k of products)planProducts.add(k);serviceLayers.clear();for(const c of categories)serviceLayers.add(c);$('includeFunctional').checked=true;renderFamily()");
assert(run("products.length===20"));
const all=run("globalThis.matrix=planRows();matrix");
assert(all.length>100);
assert(all.every(r=>r.confidence==='Candidate'&&r.requirement==='Conditional'&&!r.owner));
assert.equal(new Set(all.map(r=>r.id)).size,all.length);
assert(run("scopeForExport.get(matrix).filter(x=>x[0].startsWith('Profile · ')).length===20"));
const before=run("JSON.stringify(scopeForExport.get(matrix))");
run("dbByFamily.set('WSUS','local');$('gitlabDB').value='bundled';serviceLayers.clear();planProducts.clear()");
assert.equal(run("JSON.stringify(scopeForExport.get(matrix))"),before);
const full=Buffer.from(await run("workbook(matrix)").arrayBuffer());
assert(full.includes(Buffer.from('Separate PostgreSQL VM')));
assert(full.includes(Buffer.from('Platform layers')));
if(process.env.VARIANT_DIR)fs.writeFileSync(process.env.VARIANT_DIR+'/all-products.xlsx',full);
console.log('PASS database presets and 20-family architecture export with immutable scope snapshot ('+all.length+' paths)');
// Exact-name/alias reverse lookup must not imply CVE applicability or infer packages.
assert(run("softwareDependencies([], '26','  IIS  ').some(d=>d.product==='Microsoft CA')"));
assert(run("softwareDependencies([], '26','IIS').every(d=>d.component==='Microsoft IIS')"));
assert(run("softwareDependencies([], '26','MS SQL').every(d=>d.component==='Microsoft SQL Server')"));
assert(run("softwareDependencies([], '26','MS SQL').length>0"));
assert(run("softwareDependencies([], '26','postgres').every(d=>d.component==='PostgreSQL')"));
assert(run("softwareDependencies([], '26','JavaScript').length===0&&softwareDependencies([], '26','SQL').length===0&&softwareDependencies([], '26','CVE-2099-12345').length===0"));
assert(run("softwareDependencies([], '26','httpd').some(d=>d.product==='Tenable'&&d.component==='Apache HTTP Server')"));
assert(run("softwareDependencies([], '26','postgres').filter(d=>d.product==='AAP').map(d=>d.version).sort().join(',')==='24,26'"));
assert(run("softwareDependencies(['AAP'],'24').every(d=>d.version==='24'||!d.version)"));
assert(run("softwareDependencies([], '26','OpenSSL').length===1&&softwareDependencies([], '26','OpenSSL')[0].check.includes('FIPS')"));
assert(run("softwareDependencies([], '26','kernel').every(d=>d.component==='Linux kernel'&&d.product==='OpenShift'&&d.check.includes('RHCOS'))"));
assert(run("softwareDependencies([], '26','Quarkus').some(d=>d.product==='Keycloak / SSO'&&d.check.includes('distribution'))"));
assert(run("softwareDependencies([], '26','RHEL').every(d=>d.check.includes('backported'))"));
assert(run("softwareDependencies(products,'26').every(d=>d.check&&d.scope&&d.checkUrl.startsWith('https://')&&d.advisory.startsWith('https://'))"));
run("softwareQuery='IIS';renderSoftware();globalThis.reviewRows=[];softwareForExport.set(reviewRows,softwareDependencies([], '26','IIS'))");
const reviewXlsx=Buffer.from(await run("workbook(reviewRows)").arrayBuffer());
assert(reviewXlsx.includes(Buffer.from('Check locally'))&&reviewXlsx.includes(Buffer.from('Advisory / CVE reference'))&&reviewXlsx.includes(Buffer.from('Microsoft CA')));
if(process.env.VARIANT_DIR)fs.writeFileSync(process.env.VARIANT_DIR+'/p14-iis-review.xlsx',reviewXlsx);
run("softwareQuery='postgres';renderSoftware();globalThis.pgReview=[];softwareForExport.set(pgReview,softwareDependencies([], '26','postgres'))");
const pgReviewXlsx=Buffer.from(await run("workbook(pgReview)").arrayBuffer());
assert(pgReviewXlsx.includes(Buffer.from('AAP 2.4 reference only'))&&pgReviewXlsx.includes(Buffer.from('AAP 2.6 reference only')));
if(process.env.VARIANT_DIR)fs.writeFileSync(process.env.VARIANT_DIR+'/p14-postgres-review.xlsx',pgReviewXlsx);
console.log('PASS exact aliases, all-profile reverse lookup, package-specific evidence, safe unknown terms and software-only XLSX');
// All-family package screening is distinct from actual product dependencies.
assert(run("Object.keys(rpmHostProfiles).length+Object.keys(hostScreeningContext).length===products.length"));
assert(run("products.every(k=>Object.hasOwn(rpmHostProfiles,k)||Object.hasOwn(hostScreeningContext,k))"));
assert(run("rpmScreening('openssl-libs').length===11&&rpmScreening('openssl-libs').every(d=>d.type.includes('screening only')&&d.condition.includes('Potential')&&d.check.includes('Confirm')||d.type.includes('screening only')&&d.check.includes('rpm -q'))"));
assert(run("rpmScreening('openssl-libs').some(d=>d.product==='GitLab'&&d.check.includes('bundled'))"));
assert(run("softwareDependencies([],'26','openssl-libs').length===0&&softwareDependencies([],'26','OpenSSL').some(d=>d.product==='GitLab')"));
assert(run("rpmScreening('sqlite-libs').every(d=>d.condition.includes('Potential'))"));
assert(run("rpmScreening('sqlite-libs').every(d=>!['WSUS','SEPM','Microsoft IIS','Nutanix','Microsoft CA'].includes(d.product))"));
assert(run("rpmScreening('any-valid-rpm','rpm').length===11&&rpmScreening('any-valid-rpm','auto').length===0"));
assert(run("rpmScreening('CVE-2099-12345','rpm').length===0&&rpmScreening('x;rm','rpm').length===0&&rpmScreening('-e','rpm').length===0"));
assert(run("softwareIdentity('IIS').some(d=>d.product==='Microsoft IIS')&&softwareIdentity('MS SQL').some(d=>d.product==='Microsoft SQL Server')"));
assert(run("softwareIdentity('SQL','auto').length===0"));
assert(run("dependencyCoverage(softwareDependencies([],'26','IIS'),[]).length===20"));
assert(run("dependencyCoverage([],rpmScreening('kernel')).find(d=>d[0]==='Nutanix')[1].includes('not a CVE clearance')"));
assert(run("rpmScreening('kernel').find(d=>d.product==='OpenShift').condition.includes('RHEL host patch plan')"));
run("globalThis.rpmRows=softwareReviewExport(rpmScreening('sqlite-libs'),dependencyCoverage([],rpmScreening('sqlite-libs')))");
const rpmXlsx=Buffer.from(await run("workbook(rpmRows)").arrayBuffer());
assert(rpmXlsx.includes(Buffer.from('Host RPM screening only'))&&rpmXlsx.includes(Buffer.from('Coverage · Nutanix'))&&rpmXlsx.includes(Buffer.from('not a CVE clearance')));
if(process.env.VARIANT_DIR)fs.writeFileSync(process.env.VARIANT_DIR+'/rpm-screening.xlsx',rpmXlsx);
console.log('PASS exact RPM names, unknown package screening, 20 family dispositions, IIS/SQL self mapping, no appliance assumption and exported coverage');

// P1.4: exercise the actual regenerated prerequisite evidence and its separate workbook.
assert(run("prerequisiteEvidence.length>0&&new Set(prerequisiteEvidence.map(d=>d.id)).size===prerequisiteEvidence.length"));
assert(run("prerequisiteEvidence.every(d=>d.url.startsWith('https://')&&d.scopeUrl.startsWith('https://')&&d.baseline.startsWith('Unknown')&&d.section&&d.checked)"));
assert(run("prerequisiteMatches(['AAP'],'24','').length>0&&prerequisiteMatches(['AAP'],'24','').every(d=>d.product==='AAP'&&d.version==='24')"));
assert(run("prerequisiteMatches(['AAP'],'26','').length>0&&prerequisiteMatches(['AAP'],'26','').every(d=>d.product==='AAP'&&d.version==='26')"));
assert(run("prerequisiteMatches([],'26','binutils','rpm').length===2&&prerequisiteMatches([],'26','binutils','rpm').every(d=>d.product==='Tenable'&&d.version==='6.8.x')"));
assert(run("prerequisiteMatches([],'26','Java (JRE)','rpm').length===0&&prerequisiteMatches([],'26','CVE-2099-12345').length===0"));
assert(run("prerequisiteCoverage().length===20&&prerequisiteCoverage().filter(d=>d.status.startsWith('Pending')).length===18"));
run("globalThis.prereqRows=prerequisiteExport(prerequisiteMatches([],'26','binutils','rpm'))");
assert.equal(run('prereqRows.length'),0,'Prerequisite review must not generate firewall rules');
const prerequisiteXlsx=Buffer.from(await run("workbook(prereqRows)").arrayBuffer());
assert(prerequisiteXlsx.includes(Buffer.from('Tenable Security Center server 6.8.x reference only'))&&prerequisiteXlsx.includes(Buffer.from('binutils'))&&prerequisiteXlsx.includes(Buffer.from('no extra-install or CVE verdict inferred')));
console.log('PASS scoped prerequisite matching, coverage, unknown baseline and separate offline workbook');
