import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const catalogue=JSON.parse(fs.readFileSync(root+'src/catalogue.json','utf8'));
const html=fs.readFileSync(root+'docs/index.html','utf8');
const src=html.split('<script>')[1].split('</script>')[0];
assert(catalogue.length>0);
assert(catalogue.every(r=>r.confidence==='Candidate'&&r.tenant_clearance==='Unknown'&&r.evidence.startsWith('https://')&&!r.owner));
assert(!/https?:\/\/\d{1,3}(?:\.\d{1,3}){3}\b/.test(html));
assert(!/(?:fetch\s*\(|XMLHttpRequest|WebSocket\s*\(|sendBeacon\s*\()/g.test(src),'Unexpected runtime networking');
assert(!/<(?:script|link)\b[^>]*(?:src|href)=["']https?:/i.test(html),'External runtime resources');
class El{constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.value='';this.style={};this.classList={toggle(){}};this.clientWidth=600;this.textContent='';}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}setAttribute(){}getContext(){return new Proxy({measureText:t=>({width:t.length*6})},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)})}}
const els=new Map(),doc={getElementById(id){if(!els.has(id))els.set(id,new El());return els.get(id)},createElement:t=>new El(t),querySelectorAll:()=>[]};
const ctx=vm.createContext({document:doc,window:{addEventListener(){}},ResizeObserver:class{observe(){}},devicePixelRatio:1,TextEncoder,Uint8Array,DataView,Blob,console,URL,setTimeout});
vm.runInContext(src,ctx);
const run=s=>vm.runInContext(s,ctx);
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
assert.equal(catalogue.length,96);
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
assert.equal(run('records.filter(r=>r.requirement==="Conditional").length'),96);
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
assert.equal(run("records.length"),96);
console.log('PASS: impact incoming/outgoing, two-step paths, deduplication, cycle and zone isolation, unknown-zone caveat, empty/capped results, filter independence');

// Export all is independent of focus, filtered results and chosen rows.
run("$('search').value='636';$('status').value='';redraw();chosen.clear();$('selectVisible').onclick()");
assert.equal(run('chosen.size'),5);
assert.equal(run("$('draftAll').textContent"),'Export all 96 rules (Excel)');
assert.equal(run("$('draftAll').disabled"),false);
run('globalThis.exported=[];exportDraft=(rs,filename)=>exported.push({ids:rs.map(r=>r.id),filename});$("draftAll").onclick();$("draft").onclick()');
assert.equal(run('exported[0].ids.length'),96);
assert.equal(run('new Set(exported[0].ids).size'),96);
assert.equal(run('exported[1].ids.length'),5);
assert.equal(run('chosen.size'),5);
assert.equal(run('records.filter(eligible).length'),0);
run('records=[];redraw()');
assert.equal(run("$('draftAll').disabled"),true);
assert.equal(run("$('draft').disabled"),true);
console.log('PASS: export all ignores filters, preserves selections and disables for empty packs');
