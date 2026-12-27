import {compile} from './simulation.js';
import {PRESETS} from './bot-programs.js';
import {populateOptions} from './ui-selectors.js';

const $=id=>document.getElementById(id);
populateOptions($('robotTemplate'),[['blank','Blank starter'],...PRESETS.map((p,i)=>[String(i),p.name])]);
populateOptions($('testSlot'),PRESETS.map((p,i)=>[String(i),String(i+1)]));
const BLANK={name:'My Robot',code:'// A new program for the fictional Neon League arena.\nint main() {\n  while (1) {\n    drive(90, 35);\n  }\n}\n',description:''};
let current={signedIn:false,robots:[]},activeId=null,baseline={...BLANK},forcedDirty=false,busy=false;

function accountStatus(msg){$('accountStatus').textContent=msg;}
function status(msg,kind=''){const el=$('workshopStatus');el.textContent=msg;el.className='workshop-status'+(kind?' '+kind:'');}
async function api(payload){
 const options=payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{};
 const res=await fetch('/api/workspace',{...options,credentials:'same-origin',cache:'no-store'});
 let result;try{result=await res.json();}catch{throw Error('Workspace service unavailable.');}
 if(!res.ok)throw Error(result.error||'Request failed');return result;
}
function values(){return {name:$('workshopName').value,code:$('workshopCode').value,description:$('robotNotes').value};}
function dirty(){const v=values();return forcedDirty||Object.keys(v).some(k=>v[k]!==baseline[k]);}
function syncEditor(){
 const changed=dirty();
 $('workshopTitle').textContent=activeId?'Editing saved robot':'New robot';
 $('draftBadge').textContent=changed?'UNSAVED CHANGES':activeId?'SAVED ROBOT':'NEW DRAFT';
 $('draftBadge').classList.toggle('unsaved',changed);
 $('saveRobot').textContent=current.signedIn?(activeId?'Save changes':'Save robot'):'Sign in to save';
 $('saveCopy').disabled=!current.signedIn||!activeId||busy;
 $('saveRobot').disabled=busy;
 for(const card of $('savedRobots').children){
  if(!card.dataset.id)continue;
  const selected=card.dataset.id===activeId;card.classList.toggle('current',selected);
  const mark=card.querySelector('.current-mark');if(mark)mark.hidden=!selected;
 }
}
function setDraft(robot,id=null,unsaved=false){
 activeId=id;baseline={name:robot.name||'',code:robot.code||'',description:robot.description||''};forcedDirty=unsaved;
 $('workshopName').value=baseline.name;$('workshopCode').value=baseline.code;$('robotNotes').value=baseline.description;
 syncEditor();
}
function canReplace(){return !dirty()||confirm('Discard unsaved changes in the workshop?');}
function focusWorkshop(){ $('workshop').scrollIntoView({behavior:'smooth',block:'start'});$('workshopName').focus({preventScroll:true}); }
function show(result){
 const wasSignedIn=!!current.signedIn;current={...result,robots:result.robots||[]};
 $('guestWorkspace').hidden=!!result.signedIn;$('guestLibrary').hidden=!!result.signedIn;
 $('signedWorkspace').hidden=!result.signedIn;
 if(result.signedIn){
  accountStatus('Signed in • private workspace');
  $('libraryOwner').textContent=result.displayName;
  $('libraryCount').textContent=current.robots.length+' / '+result.limit+' robots';
  if(activeId&&!current.robots.some(r=>r.id===activeId)){activeId=null;forcedDirty=true;}
 } else {
  accountStatus('Guest mode • sign in to save robots across devices');
  if(wasSignedIn){setDraft(BLANK);$('robotSearch').value='';}
 }
 renderRobots();syncEditor();
}
async function run(task,{account=false}={}){
 if(busy)return;busy=true;syncEditor();
 try{await task();}catch(err){if(account)accountStatus(err.message);status(err.message,'error');}
 finally{busy=false;syncEditor();}
}
function download(data,filename){
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function portable(robot){return {format:'neon-robot-v1',name:robot.name,code:robot.code,description:robot.description||''};}
function exportFile(robot){
 download(portable(robot),(robot.name.replace(/[^a-zA-Z0-9_-]/g,'-')||'robot')+'.json');
}
function validate(v){
 const name=v.name.trim(),code=v.code,description=(v.description||'').trim();
 if(!name||name.length>18)throw Error('Enter a robot name (1–18 characters).');
 if(!code.trim())throw Error('Enter a program.');
 if(description.length>500)throw Error('Notes must be 500 characters or fewer.');
 const program=compile(code);return {robot:{name,code,description},program};
}
function button(label,fn,cls='secondary'){
 const b=document.createElement('button');b.textContent=label;b.type='button';b.className=cls;b.onclick=fn;return b;
}
function loadRobot(robot){
 if(!canReplace())return;setDraft(robot,robot.id);status('Loaded '+robot.name+'. Edit and save changes, or save as a new copy.','success');focusWorkshop();
}
function duplicateRobot(robot){
 if(!canReplace())return;
 const name=robot.name.slice(0,13)+' copy';
 setDraft({...robot,name},null,true);status('Copy ready. Give it a new name and save it; the original stays unchanged.');focusWorkshop();
}
function renderRobots(){
 const host=$('savedRobots');host.replaceChildren();if(!current.signedIn)return;
 const q=$('robotSearch').value.trim().toLowerCase(),sort=$('robotSort').value;
 let list=current.robots.filter(r=>(r.name+' '+(r.description||'')).toLowerCase().includes(q));
 list.sort(sort==='name'?(a,b)=>a.name.localeCompare(b.name):(a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)));
 if(!list.length){
  const p=document.createElement('p');p.className='workspace-note';p.textContent=q?'No robots match your search.': 'No saved robots yet. Start a new robot, then save it here.';host.append(p);return;
 }
 for(const robot of list){
  const card=document.createElement('article');card.className='saved-robot';card.dataset.id=robot.id;
  const title=document.createElement('strong');title.textContent=robot.name;
  const mark=document.createElement('span');mark.textContent='EDITING';mark.className='current-mark';mark.hidden=robot.id!==activeId;
  const desc=document.createElement('p');desc.textContent=robot.description||'No notes';
  const date=document.createElement('small');date.textContent='Updated '+new Date(robot.updatedAt).toLocaleString();
  const actions=document.createElement('div');actions.className='robot-actions';
  actions.append(
   button('Edit',()=>loadRobot(robot)),
   button('Duplicate',()=>duplicateRobot(robot)),
   button('Export',()=>{exportFile(robot);status('Exported '+robot.name+'.','success');}),
   button('Delete',()=>run(async()=>{
    if(!confirm('Permanently delete saved robot '+robot.name+'?'))return;
    const result=await api({action:'delete',id:robot.id});
    show(result);status('Deleted '+robot.name+'.'+(dirty()?' The unsaved workshop draft is unchanged.':''),'success');
   },{account:true}),'secondary danger')
  );
  card.append(title,mark,desc,date,actions);host.append(card);
 }
}
function template(){
 const index=$('robotTemplate').value;
 if(index==='blank')return {...BLANK};
 const preset=PRESETS[Number(index)];
 return {name:preset.name.slice(0,13)+' copy',code:preset.code,description:'Started from the '+preset.name+' template.'};
}
function showTemplate(){
 if(!canReplace())return;
 setDraft(template());status('New draft ready. Rename it, check the code and save it.');focusWorkshop();
}
function openAccount(){
 $('accountPanel').open=true;$('accountPanel').scrollIntoView({behavior:'smooth',block:'center'});$('displayName').focus({preventScroll:true});
 status('Sign in or create a workspace to save this draft. You can export it without signing in.');
}
async function save(copy=false){
 if(!current.signedIn){openAccount();return;}
 const {robot}=validate(values());
 if(copy&&!activeId)throw Error('Load a saved robot before saving a copy.');
 if(copy&&current.robots.find(r=>r.id===activeId)?.name===robot.name){
  robot.name=robot.name.slice(0,13)+' copy';
 }
 const result=await api({action:'save',...(activeId&&!copy?{id:activeId}:{}),...robot});
 const saved=result.robots.find(r=>r.id===result.savedId);
 if(!saved)throw Error('Saved robot was not returned by the workspace service. Refresh your library.');
 show(result);setDraft(saved,saved.id);
 $('robotSearch').value='';renderRobots();syncEditor();
 status(copy?'Saved as a separate robot. The original is unchanged.':'Saved '+saved.name+' to your private library.','success');
}
async function readFile(file){
 if(!file)return null;
 if(file.size>100000)throw Error('Robot file is too large.');
 const raw=JSON.parse(await file.text());
 if(raw?.format!=='neon-robot-v1'||typeof raw.name!=='string'||typeof raw.code!=='string'||(raw.description!==undefined&&typeof raw.description!=='string'))throw Error('Not a valid Neon robot file.');
 return validate({name:raw.name,code:raw.code,description:raw.description||''}).robot;
}
function loadArena(robot){
 $('code').value=robot.code;$('botName').value=robot.name;
 $('code').dispatchEvent(new Event('input',{bubbles:true}));$('botName').dispatchEvent(new Event('input',{bubbles:true}));
}
function clearKey(){ $('newKey').value='';$('newKey').type='password';$('showKey').textContent='Show';$('newKeyBox').hidden=true; }
$('newRobot').onclick=()=>{if(!canReplace())return;$('robotTemplate').value='blank';setDraft(BLANK);status('New robot draft. Pick a template or type your own code.');focusWorkshop();};
$('useTemplate').onclick=showTemplate;
$('robotSearch').addEventListener('input',()=>{renderRobots();syncEditor();});
$('robotSort').onchange=()=>{renderRobots();syncEditor();};
for(const id of ['workshopName','workshopCode','robotNotes'])$(id).addEventListener('input',()=>{syncEditor();status('Unsaved draft. Check code, save, or apply to a test slot.');});
$('checkProgram').onclick=()=>run(async()=>{
 const {program}=validate(values());status('Code valid • '+program.length+' compiled virtual instructions.','success');
});
$('saveRobot').onclick=()=>run(()=>save());
$('saveCopy').onclick=()=>run(()=>save(true));
$('workshopExport').onclick=()=>run(async()=>{const {robot}=validate(values());exportFile(robot);status('Robot file exported. Import this file into any Neon League workspace.','success');});
$('workshopImport').onclick=()=>$('workshopFile').click();
$('workshopFile').onchange=()=>run(async()=>{
 const file=$('workshopFile').files[0];$('workshopFile').value='';
 const robot=await readFile(file);if(!robot||!canReplace())return;
 setDraft(robot,null,true);status('Imported '+robot.name+' as a new draft. Check and save it when ready.','success');
});
$('testRobot').onclick=()=>run(async()=>{
 const {robot}=validate(values());const slot=Number($('testSlot').value);
 const tab=$('tabs').children[slot];
 if(!tab)throw Error('Test arena is unavailable. Reload the page and try again.');
 if(!confirm('Replace test slot '+(slot+1)+' ('+tab.textContent+') and reset the match? Save any previous program you want to keep.'))return;
 tab.click();loadArena(robot);$('compile').click();
 if(!$('compileStatus').textContent.startsWith('Compiled '))throw Error('The arena could not apply this program.');
 status(robot.name+' applied to test slot '+(slot+1)+'. Press Start in the arena.','success');
 document.querySelector('.battle').scrollIntoView({behavior:'smooth',block:'start'});
});
$('editInWorkshop').onclick=()=>{if(!canReplace())return;
 setDraft({name:$('botName').value,code:$('code').value,description:''},null,true);
 status('Copied from the test slot into a new workshop draft. Save it to your library.');focusWorkshop();
};
$('exportRobot').onclick=()=>run(async()=>{const {robot}=validate({name:$('botName').value,code:$('code').value,description:''});exportFile(robot);status('Test-slot program exported.','success');});
$('importRobot').onclick=()=>$('importFile').click();
$('importFile').onchange=()=>run(async()=>{
 const file=$('importFile').files[0];$('importFile').value='';const robot=await readFile(file);if(!robot)return;
 if(!confirm('Replace the selected test-slot editor contents?'))return;loadArena(robot);
 status('Loaded '+robot.name+' into the test-slot editor. Compile & apply to use it.','success');
});
$('newAccount').addEventListener('submit',ev=>{ev.preventDefault();run(async()=>{
 const result=await api({action:'create',displayName:$('displayName').value});
 const key=result.accessKey;delete result.accessKey;show(result);
 $('newKey').value=key;$('newKey').type='password';$('showKey').textContent='Show';$('newKeyBox').hidden=false;$('displayName').value='';
 status('Workspace created. Save your access key now, then save your robot.','success');
},{account:true});});
$('signIn').addEventListener('submit',ev=>{ev.preventDefault();run(async()=>{
 const key=$('accessKey').value.trim();$('accessKey').value='';show(await api({action:'signin',key}));
 status('Signed in. Your saved robots are ready.','success');
},{account:true});});
$('showKey').onclick=()=>{$('newKey').type=$('newKey').type==='password'?'text':'password';$('showKey').textContent=$('newKey').type==='password'?'Show':'Hide';};
$('copyKey').onclick=()=>run(async()=>{await navigator.clipboard.writeText($('newKey').value);status('Access key copied. Save it in your password manager.','success');},{account:true});
$('hideKey').onclick=clearKey;
$('logout').onclick=()=>run(async()=>{
 if(!canReplace())return;show(await api({action:'logout'}));clearKey();status('Signed out. Saved robots remain in your private library.');
},{account:true});
$('refreshLibrary').onclick=()=>run(async()=>{
 show(await api());status('Library refreshed. Your current draft has not been replaced.','success');
},{account:true});
$('deleteWorkspace').onclick=()=>run(async()=>{
 if(!confirm('Permanently delete this workspace and all saved robots?'))return;
 const key=$('deleteKey').value.trim();$('deleteKey').value='';
 show(await api({action:'deleteWorkspace',key,confirm:true}));clearKey();status('Workspace deleted.');
},{account:true});
setDraft(BLANK);
run(async()=>{
 try{show(await api());}catch(err){show({signedIn:false});accountStatus('Workspace service unavailable; guest play is available. '+err.message);}
},{account:true});
