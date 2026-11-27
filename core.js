import {WEAPONS, BY_ID} from './data.js';
export const STORAGE_KEY = 'apexguntracker.v1';
export const blankState = () => ({schema:1,selected:'spitfire',favorites:['spitfire'],weapons:{},updatedAt:null});
export const clamp = (value,max) => Math.max(0, Math.min(max,Math.trunc(Number(value)||0)));
export const recordFor = (state,id) => state.weapons[id] || {level:null,counts:{}};
export const countFor = (state,id,trial) => clamp(recordFor(state,id).counts[trial.id],trial.target);
export const completed = (state,weapon) => weapon.trials.filter(t=>countFor(state,weapon.id,t)===t.target).length;
export const mastered = (state,weapon) => completed(state,weapon)===5 && recordFor(state,weapon.id).level>=100;
export const progress = (state,weapon) => weapon.trials.reduce((sum,t)=>sum+countFor(state,weapon.id,t)/t.target,0)/5;
export const estimate = (remaining,perMatch,minutes) => perMatch>0 && minutes>0 ? {matches:Math.ceil(remaining/perMatch),hours:Math.ceil(remaining/perMatch)*minutes/60} : null;
export function setCount(state,id,trialId,value){
  const trial=BY_ID[id]?.trials.find(t=>t.id===trialId);
  if(!trial) throw new Error('Unknown trial');
  const r=recordFor(state,id);
  state.weapons[id]={...r,counts:{...r.counts,[trialId]:clamp(value,trial.target)}};
}
export function setLevel(state,id,value){
  if(!BY_ID[id]) throw new Error('Unknown weapon');
  const level=value===''||value===null?null:clamp(value,100000);
  if(level===0) throw new Error('Weapon level must be at least 1.');
  state.weapons[id]={...recordFor(state,id),level};
}
// Reject malformed backups instead of silently replacing a user's real progress.
// Only known keys are copied, preventing imported objects/HTML from entering the UI.
export function validateState(input){
  if(!input||input.schema!==1||!input.weapons||typeof input.weapons!=='object'||Array.isArray(input.weapons)) throw new Error('This is not an ApexGunTracker v1 backup.');
  const out=blankState();
  if(input.selected!==undefined&&!Object.hasOwn(BY_ID,input.selected)) throw new Error('Unknown selected weapon.');
  out.selected=input.selected||'spitfire';
  if(input.favorites!==undefined&&(!Array.isArray(input.favorites)||input.favorites.some(id=>!Object.hasOwn(BY_ID,id)))) throw new Error('Invalid favorites.');
  out.favorites=[...new Set(input.favorites||[])];
  for(const [id,r] of Object.entries(input.weapons)){
    if(!Object.hasOwn(BY_ID,id)||!r||typeof r!=='object'||!r.counts||typeof r.counts!=='object'||Array.isArray(r.counts)) throw new Error('Invalid weapon record.');
    if(r.level!==null&&(!Number.isSafeInteger(r.level)||r.level<1||r.level>100000)) throw new Error('Invalid weapon level.');
    const counts={};
    for(const [key,n] of Object.entries(r.counts)){
      const t=BY_ID[id].trials.find(t=>t.id===key);
      if(!t||!Number.isSafeInteger(n)||n<0||n>t.target) throw new Error('Invalid trial count.');
      counts[key]=n;
    }
    out.weapons[id]={level:r.level,counts};
  }
  out.updatedAt=typeof input.updatedAt==='string'?input.updatedAt:null;
  return out;
}
export function totals(state){
  return {trials:WEAPONS.reduce((n,w)=>n+completed(state,w),0),mastered:WEAPONS.filter(w=>mastered(state,w)).length,started:WEAPONS.filter(w=>progress(state,w)>0||recordFor(state,w.id).level!==null).length};
}
