import {WEAPONS,BY_ID,CATEGORIES,REVIEWED,PATCH_SOURCE,SPITFIRE_SAMPLE} from './data.js';
import {STORAGE_KEY,blankState,recordFor,countFor,completed,mastered,progress,totals,setCount,setLevel,validateState,estimate} from './core.js';
const $=id=>document.getElementById(id), fmt=n=>n.toLocaleString('en-US');
let state=blankState(), history=[], favoritesOnly=false, hideCompleted=false, toastTimer, storageBlocked=false;
let pendingImport=null;
try{const saved=localStorage.getItem(STORAGE_KEY);if(saved)state=validateState(JSON.parse(saved));}
catch(error){storageBlocked=true;$('storageWarning').hidden=false;$('storageWarning').textContent='Saved progress could not be read. Existing data has been left untouched. Export this session as a backup before closing; use Backup to recover or start a fresh save.';}
function notify(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3500);}
function save(){
  state.updatedAt=new Date().toISOString();
  try{if(storageBlocked)throw new Error('Storage blocked');localStorage.setItem(STORAGE_KEY,JSON.stringify(state));$('saveStatus').textContent='Saved in this browser';}
  catch(error){$('saveStatus').textContent='Not saved';$('storageWarning').hidden=false;$('storageWarning').textContent=storageBlocked?'An unreadable saved record is protected. Changes are in memory only. Open Backup to export, recover, or start a fresh save.':'This browser is blocking saves or storage is full. Your changes are in memory only. Export a backup before closing this page.';}
}
function commit(action){history.push(structuredClone(state));if(history.length>50)history.shift();action();save();$('undo').disabled=false;}
function openModal(title,html){$('modalTitle').textContent=title;$('modalBody').innerHTML=html;$('modal').showModal();}
$('closeModal').onclick=()=>$('modal').close();
$('modal').addEventListener('click',e=>{if(e.target===$('modal')){const r=$('modal').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('modal').close();}});
function icon(type){const paths={damage:'<path d="m14 2-9 12h6l-1 8 9-12h-6Z"/>',hipfire:'<path d="M3 8h18M3 16h18M8 3v18M16 3v18"/><circle cx="12" cy="12" r="3"/>',headshot:'<circle cx="12" cy="8" r="5"/><path d="M4 22v-4l5-3h6l5 3v4M12 1v4M5 8H1M23 8h-4"/>',ads:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/>',range:'<path d="M3 8v8m18-8v8M3 12h18M7 9l-4 3 4 3m10-6 4 3-4 3"/>',kills:'<path d="m12 2 9 5v8l-9 7-9-7V7Z"/><path d="m8 9 8 8m0-8-8 8"/>'};return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[type]}</svg>`;}
function renderList(){
 const q=$('search').value.trim().toLowerCase(),category=$('category').value;
 const list=WEAPONS.filter(w=>(category==='all'||w.category===category)&&(!favoritesOnly||state.favorites.includes(w.id))&&`${w.name} ${w.category} ${w.id}`.toLowerCase().includes(q));
 $('weaponList').innerHTML=CATEGORIES.map(cat=>{const group=list.filter(w=>w.category===cat);return group.length?`<div class="group-label">${cat} <span> / ${group.length}</span></div>${group.map(w=>`<button class="weapon-item" data-weapon="${w.id}" aria-current="${state.selected===w.id}" aria-label="${w.name}, ${completed(state,w)} of 5 trials complete"><span>${state.favorites.includes(w.id)?'★ ':''}${w.name}<span class="mini-dots" aria-hidden="true">${w.trials.map(t=>countFor(state,w.id,t)===t.target?'<b>◆</b>':'◆').join('')}</span></span><small>${completed(state,w)}/5 ${mastered(state,w)?'✓':''}</small></button>`).join('')}`:'';}).join('')||'<p class="empty">No matching weapons.<br>Try another search or category.</p>';
}
// Counter edits only change badges, not the roster. Keep nodes and focus intact.
function refreshWeaponBadges(){
 $('weaponList').querySelectorAll('[data-weapon]').forEach(button=>{
  const w=BY_ID[button.dataset.weapon],done=completed(state,w);
  button.setAttribute('aria-label',`${w.name}, ${done} of 5 trials complete`);
  button.querySelector('small').textContent=`${done}/5 ${mastered(state,w)?'✓':''}`;
  button.querySelector('.mini-dots').innerHTML=w.trials.map(t=>countFor(state,w.id,t)===t.target?'<b>◆</b>':'◆').join('');
 });
}
function renderStats(){const t=totals(state);$('totalTrials').innerHTML=`${t.trials}<span>/145</span>`;$('totalMasters').innerHTML=`${t.mastered}<span>/29</span>`;$('totalStarted').textContent=t.started;}
function trialHTML(w,t,index){const n=countFor(state,w.id,t),done=n===t.target;return `<article class="trial-card ${done?'done':''}" id="card-${t.id}" ${hideCompleted&&done?'hidden':''}><div class="trial-icon">${icon(t.icon)}</div><div class="trial-body"><div class="trial-top"><h3 id="name-${t.id}">${t.name}</h3><small id="status-${t.id}">${done?'✓ COMPLETE':`TRIAL 0${index+1}`}</small></div><p class="condition">${t.condition} with the ${w.name}.</p><div class="progress-meta"><strong id="count-${t.id}">${fmt(n)} <span>/ ${fmt(t.target)}</span></strong><span id="remaining-${t.id}">${done?'Completed':fmt(t.target-n)+' left'}</span></div><div class="bar" id="bar-${t.id}" role="progressbar" aria-labelledby="name-${t.id}" aria-valuemin="0" aria-valuemax="${t.target}" aria-valuenow="${n}"><span style="width:${n/t.target*100}%"></span></div><p class="reward">◇ REWARD &nbsp; ${t.reward}</p></div><div class="counter"><label class="sr-only" for="input-${t.id}">${t.name} progress</label><input id="input-${t.id}" data-count="${t.id}" type="number" inputmode="numeric" min="0" max="${t.target}" step="1" value="${n}"><div class="steps">${[1,5,10].map(step=>`<button data-trial="${t.id}" data-delta="${step}" aria-label="Add ${step} to ${t.name}" ${done?'disabled':''}>+${step}</button>`).join('')}</div><div class="steps negative">${[1,5,10].map(step=>`<button data-trial="${t.id}" data-delta="-${step}" aria-label="Subtract ${step} from ${t.name}" ${n===0?'disabled':''}>−${step}</button>`).join('')}</div></div></article>`;}
function renderWeapon(){
 const w=BY_ID[state.selected],r=recordFor(state,w.id),fav=state.favorites.includes(w.id);
 $('weaponPanel').innerHTML=`<div class="weapon-hero"><div><p class="eyebrow">${w.category.toUpperCase()} / MASTERY RECORD</p><h2>${w.name}</h2><div class="hero-meta"><span class="tag">All trials unlocked</span><button class="favorite" id="favorite" aria-pressed="${fav}">${fav?'★ Favorited':'☆ Favorite'}</button></div></div><div class="level-box"><label for="level">WEAPON LEVEL</label><input id="level" type="number" inputmode="numeric" min="1" max="100000" value="${r.level??''}" placeholder="—"><small>Enter your in-game level</small><div class="level-step"><button data-level="-1" aria-label="Decrease weapon level">−</button><button data-level="1" aria-label="Increase weapon level">+</button></div></div></div>
 <div class="trial-header"><h3>MASTERY TRIALS <span class="accent" id="completedCount"></span></h3><label><input id="hideCompleted" type="checkbox" ${hideCompleted?'checked':''}> Hide completed</label></div><p class="trial-intro">Complete in any order. Update each counter to match your in-game trial screen.</p>
 <div id="trials">${w.trials.map((t,i)=>trialHTML(w,t,i)).join('')}</div><div id="allComplete" class="empty" hidden>All five trials complete. Your weapon banner is ready.</div>
 <div class="trial-summary"><span class="gold" id="trialPercent"></span><span>average trial progress</span><span>·</span><span id="levelRemaining"></span></div>
 <div class="rewards-grid"><div class="master-card"><div class="master-emblem" aria-hidden="true">◇</div><div><h3>${w.name.toUpperCase()} MASTER</h3><p>Complete all 5 trials · Legendary banner frame</p><strong id="weaponReward"></strong></div></div><div class="master-card"><div class="master-emblem" aria-hidden="true">♜</div><div><h3>WEAPONS MASTER</h3><p>Level 100 + all trials on every weapon</p><strong id="globalReward"></strong></div></div></div>
 <details class="details"><summary>PLAN YOUR NEXT MILESTONE</summary><div class="details-content"><div class="planner-grid"><label>Trial<select id="planTrial">${w.trials.map(t=>`<option value="${t.id}">${t.name}</option>`).join('')}</select></label><label>Progress per match<input id="planRate" type="number" min="0.1" step="any" value="1"></label><label>Minutes per match<input id="planMinutes" type="number" min="0.1" step="any" value="15"></label></div><p class="estimate" id="estimate"></p><p class="fineprint">Estimate for this trial only, using your averages. Trial counts do not determine weapon XP or level.</p></div></details>
 ${w.id==='spitfire'&&progress(state,w)===0?'<div class="sample"><p><b>Already working on the Spitfire?</b><br>Load the supplied screenshot: damage complete, 14 hipfire, 123 ADS, 5 long range, 137 kills.</p><button id="sample">Load screenshot values</button></div>':''}
 <div class="bottom-actions"><a href="${w.source}" target="_blank" rel="noopener noreferrer">Trial requirements ↗ · Checked ${REVIEWED}</a><button class="text-button" id="resetWeapon">Reset this weapon</button></div>`;
 const next=w.trials.find(t=>countFor(state,w.id,t)<t.target);if(next)$('planTrial').value=next.id;
 $('hideCompleted').onchange=e=>{hideCompleted=e.target.checked;updateProgress();};
 $('favorite').onclick=()=>{const i=state.favorites.indexOf(w.id);commit(()=>{if(i<0)state.favorites.push(w.id);else state.favorites.splice(i,1);});renderList();const selected=state.favorites.includes(w.id);$('favorite').setAttribute('aria-pressed',selected);$('favorite').textContent=selected?'★ Favorited':'☆ Favorite';};
 wireNumber($('level'), value=>value===''||Number.isSafeInteger(Number(value))&&Number(value)>=1&&Number(value)<=100000,
   value=>setLevel(state,w.id,value),()=>recordFor(state,w.id).level??'');
 $('weaponPanel').querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{const current=recordFor(state,w.id).level;const next=current===null?1:Math.max(1,Math.min(100000,current+Number(b.dataset.level)));commit(()=>setLevel(state,w.id,next));$('level').value=next;updateProgress();});
 $('weaponPanel').querySelectorAll('[data-count]').forEach(input=>wireNumber(input,
   value=>value!==''&&Number.isSafeInteger(Number(value)),
   value=>setCount(state,w.id,input.dataset.count,Number(value)),
   ()=>countFor(state,w.id,w.trials.find(t=>t.id===input.dataset.count))));
 $('weaponPanel').querySelectorAll('[data-delta]').forEach(b=>b.onclick=()=>{const t=w.trials.find(t=>t.id===b.dataset.trial);commit(()=>setCount(state,w.id,t.id,countFor(state,w.id,t)+Number(b.dataset.delta)));updateProgress();});
 for(const id of ['planTrial','planRate','planMinutes'])$(id).addEventListener('input',updateEstimate);
 $('resetWeapon').onclick=()=>openModal('Reset this weapon?',`<p>This clears the five trial counters and recorded level for <b>${w.name}</b>. Other weapons stay as they are. You can undo this reset during this session.</p><div class="modal-actions"><button class="danger" id="confirmReset">Reset ${w.name}</button><button id="cancelReset">Cancel</button></div>`);
 if($('sample'))$('sample').onclick=()=>{commit(()=>{state.weapons.spitfire=structuredClone(SPITFIRE_SAMPLE);state.selected='spitfire';});render();notify('Spitfire screenshot loaded. Add your weapon level separately.');};
 updateProgress();
}
// Save valid typed values on input, not only on blur. One edit session occupies
// one undo slot; leave the active text untouched so multi-digit typing stays natural.
function wireNumber(input,isValid,apply,current){
 let hasSnapshot=false;
 input.addEventListener('focus',()=>{hasSnapshot=false;});
 input.addEventListener('input',()=>{
  if(!isValid(input.value))return;
  if(!hasSnapshot){commit(()=>apply(input.value));hasSnapshot=true;}
  else {apply(input.value);save();}
  updateProgress(input.id);
 });
 input.addEventListener('blur',()=>{
  if(!isValid(input.value))notify('Use a valid whole number. The last valid value was kept.');
  input.value=current();hasSnapshot=false;updateProgress(null,false);
 });
}
// Update existing counter nodes instead of replacing them: keeps keyboard focus,
// supports rapid repeated clicks, and avoids losing a click after editing an input.
function updateProgress(editingId=null,refreshList=true){
 const w=BY_ID[state.selected];
 w.trials.forEach((t,i)=>{const n=countFor(state,w.id,t),done=n===t.target,card=$('card-'+t.id);card.classList.toggle('done',done);card.hidden=hideCompleted&&done&&editingId!=='input-'+t.id;if(editingId!=='input-'+t.id)$('input-'+t.id).value=n;$('count-'+t.id).innerHTML=`${fmt(n)} <span>/ ${fmt(t.target)}</span>`;$('remaining-'+t.id).textContent=done?'Completed':fmt(t.target-n)+' left';$('status-'+t.id).textContent=done?'✓ COMPLETE':`TRIAL 0${i+1}`;$('bar-'+t.id).setAttribute('aria-valuenow',n);$('bar-'+t.id).firstElementChild.style.width=n/t.target*100+'%';card.querySelectorAll('[data-delta]').forEach(b=>b.disabled=Number(b.dataset.delta)>0?done:n===0);});
 const c=completed(state,w),level=recordFor(state,w.id).level;
 $('completedCount').textContent=`${c} / 5`;$('trialPercent').textContent=`${Math.floor(progress(state,w)*100)}%`;$('weaponReward').textContent=c===5?'✓ Trials complete':`${c} / 5 trials complete`;$('globalReward').textContent=`${totals(state).mastered} / 29 weapons mastered`;
 $('levelRemaining').textContent=level===null?'Add your level to track level 100':level>=100?'Level 100 reached':`${100-level} levels to level 100`;
 $('allComplete').hidden=!(hideCompleted&&c===5);renderStats();if(refreshList)refreshWeaponBadges();updateEstimate();
}
function updateEstimate(){if(!$('planTrial'))return;const w=BY_ID[state.selected],t=w.trials.find(t=>t.id===$('planTrial').value),remaining=t.target-countFor(state,w.id,t);const e=estimate(remaining,Number($('planRate').value),Number($('planMinutes').value));$('estimate').textContent=remaining===0?'This trial is complete. Choose another milestone.':e?`About ${fmt(e.matches)} matches · ${e.hours.toLocaleString('en-US',{maximumFractionDigits:1})} hours to finish`:'Enter positive averages to estimate your next milestone.';}
function render(){renderStats();renderList();renderWeapon();$('undo').disabled=!history.length;}
$('category').insertAdjacentHTML('beforeend',CATEGORIES.map(c=>`<option>${c}</option>`).join(''));
$('search').oninput=renderList;$('category').onchange=renderList;
$('allFilter').onclick=()=>{favoritesOnly=false;$('allFilter').setAttribute('aria-pressed','true');$('favoriteFilter').setAttribute('aria-pressed','false');renderList();};
$('favoriteFilter').onclick=()=>{favoritesOnly=true;$('favoriteFilter').setAttribute('aria-pressed','true');$('allFilter').setAttribute('aria-pressed','false');renderList();};
$('weaponList').onclick=e=>{const b=e.target.closest('[data-weapon]');if(!b)return;state.selected=b.dataset.weapon;save();render();};
$('undo').onclick=()=>{if(!history.length)return;state=history.pop();save();render();notify('Last change undone.');};
function exportBackup(){const blob=new Blob([JSON.stringify({...state,app:'ApexGunTracker'},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`ApexGunTracker-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Backup exported.');}
$('backup').onclick=()=>openModal('Keep your progress',`<p>Your tracker saves to this browser on this device. Export a backup before clearing browser data, changing browsers, or moving to your phone.</p><button id="export" class="primary">Export progress (.json)</button><label class="import-label">Restore a previous backup<input type="file" id="import" accept=".json,application/json"></label><p id="importStatus" role="status"></p><div id="importActions" hidden><button id="confirmImport" class="primary">Replace progress with this backup</button></div>${storageBlocked?'<hr><p>The previous saved record could not be read. You can download its raw contents for recovery, or explicitly replace it with this session.</p><div class="modal-actions"><button id="rawBackup">Download original record</button><button id="freshSave">Save this session instead</button></div>':''}`);
function sources(){openModal('Requirements & sources',`<p>Reviewed <b>${REVIEWED}</b>. These are the redesigned trials introduced in <a href="${PATCH_SOURCE}" target="_blank" rel="noopener">EA’s Takeover patch notes</a>, which removed weapon-level restrictions. Older level-gated guides are not used.</p><p>Counts are transcribed from the Apex Legends Wiki’s current weapon mastery tables. The supplied in-game Spitfire screenshots corroborate its five targets and reward order. Community tables can lag a patch; your in-game trial screen is authoritative.</p><p>Exceptions are explicit: Bocek has 75 ADS / 100 range kills; Kraber has lower targets; Triple Take uses hipfire instead of headshot kills. Hemlok variants share a mastery record. RE-45 uses one shared record.</p><table class="source-table"><thead><tr><th>Weapon</th><th>Trial source</th></tr></thead><tbody>${WEAPONS.map(w=>`<tr><td>${w.name}</td><td><a target="_blank" rel="noopener" href="${w.source}">Wiki mastery table ↗</a></td></tr>`).join('')}</tbody></table><p>Wiki attribution: Apex Legends Wiki contributors, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. Requirement wording has been condensed. Apex Legends names belong to EA / Respawn.</p>`);}
$('sources').onclick=sources;
$('help').onclick=()=>openModal('Your next trial, at a glance',`<p><b>1. Choose a weapon.</b> Search all 29 weapons or filter by class. Star your favorites for easy access.</p><p><b>2. Match your in-game counters.</b> Type a value directly, or use +1 / +5 / +10 on the right. The matching subtraction buttons sit directly underneath. Damage totals are easiest to type.</p><p><b>3. Log the weapon level separately.</b> Kills and damage do not map to a guaranteed level. Trials are available in any order. Completing all five earns that weapon’s mastery banner; Weapons Master requires level 100 and all trials on every weapon.</p><p><b>4. Plan a milestone.</b> Expand the planner and enter your average progress and minutes per match. Estimates apply to one trial, not weapon XP.</p><p><b>Counters are independent.</b> A kill can qualify for multiple trials. Update every relevant counter to match the game; adding an ADS kill here does not automatically change total kills.</p><p>Changes save immediately in this browser. Undo reverses the last 50 edits in this session. Export/import moves your progress between devices. Nothing reads or changes your EA account.</p><button id="showSources">View verified requirements & sources</button>`);
$('modalBody').addEventListener('change',async e=>{
 if(e.target.id!=='import')return;
 pendingImport=null;$('importActions').hidden=true;const file=e.target.files[0];if(!file)return;
 try{if(file.size>1000000)throw new Error('Backup is too large (maximum 1 MB).');pendingImport=validateState(JSON.parse(await file.text()));const t=totals(pendingImport);$('importStatus').textContent=`Valid backup: ${t.started} weapons started, ${t.trials} trials complete. Restoring replaces your current progress; export first if you need both.`;$('importActions').hidden=false;}
 catch(error){$('importStatus').textContent=`Import stopped: ${error.message}`;}
});
$('modalBody').addEventListener('click',e=>{
 const id=e.target.closest('button')?.id;
 if(id==='export')exportBackup();
 if(id==='confirmImport'&&pendingImport){const imported=pendingImport;commit(()=>{state=imported;});pendingImport=null;$('modal').close();render();notify('Backup restored.');}
 if(id==='confirmReset'){const weapon=state.selected;commit(()=>{delete state.weapons[weapon];});$('modal').close();render();notify('Weapon progress reset. Undo is available.');}
 if(id==='cancelReset')$('modal').close();
 if(id==='showSources'){$('modal').close();sources();}
 if(id==='freshSave'){storageBlocked=false;save();try{if(localStorage.getItem(STORAGE_KEY)===JSON.stringify(state))$('storageWarning').hidden=true;}catch{}$('modal').close();notify('Save attempted. Check the save status.');}
 if(id==='rawBackup'){try{const value=localStorage.getItem(STORAGE_KEY);const url=URL.createObjectURL(new Blob([value??''],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download='ApexGunTracker-recovery.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch{notify('Browser storage cannot be accessed.');}}
});
// A second tab's successful save is authoritative. Clear stale undo snapshots so
// an undo here cannot silently overwrite newer progress from the other tab.
window.addEventListener('storage',e=>{if(e.key!==STORAGE_KEY)return;try{state=e.newValue?validateState(JSON.parse(e.newValue)):blankState();history=[];storageBlocked=false;render();notify('Progress updated from another tab.');}catch{notify('Another tab wrote an unreadable save. Current progress was kept.');}});
render();if(!storageBlocked){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));$('saveStatus').textContent='Saved in this browser';}catch{save();}}
