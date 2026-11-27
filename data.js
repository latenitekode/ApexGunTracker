/** Reviewed 2026-11-27 against the current wiki mastery tables.
 * Trial IDs are permanent storage keys. Never rename IDs to change display text.
 * Class templates reduce repetition; exceptions below are intentionally explicit.
 */
export const REVIEWED = '2026-11-27';
export const PATCH_SOURCE = 'https://www.ea.com/games/apex-legends/apex-legends/news/takeover-patch-notes';
export const CATEGORIES = ['Assault rifles', 'SMGs', 'LMGs', 'Marksman', 'Snipers', 'Shotguns', 'Pistols'];
const templates = {
  'Assault rifles': [30000, 'hipfire', 100, 200, 250, 50, 700],
  SMGs: [30000, 'hipfire', 100, 150, 200, 10, 600],
  LMGs: [30000, 'hipfire', 100, 200, 250, 50, 700],
  Marksman: [25000, 'headshot', 100, 200, 250, 60, 600],
  Snipers: [25000, 'headshot', 100, 150, 200, 80, 500],
  Shotguns: [20000, 'hipfire', 100, 150, 200, 10, 500],
  Pistols: [25000, 'hipfire', 100, 150, 200, 10, 500],
};
// Each entry records the exact page used to check its values, including redirects.
const roster = [
  ['havoc','HAVOC Rifle','Assault rifles','HAVOC'],
  ['flatline','VK-47 Flatline','Assault rifles','Shell_Game'],
  ['hemlok','Hemlok','Assault rifles','The_Notorious_One'],
  ['nemesis','Nemesis Burst AR','Assault rifles','Nemesis_Burst_AR'],
  ['r301','R-301 Carbine','Assault rifles','Dynastic_Cycle'],
  ['alternator','Alternator','SMGs','Alternator'],
  ['car','C.A.R. SMG','SMGs','C.A.R.'],
  ['prowler','Prowler','SMGs','Burst_of_Courage'],
  ['r99','R-99','SMGs','Shredder'],
  ['volt','Volt','SMGs','Warped_Impact'],
  ['devotion','Devotion','LMGs','Devotion_LMG'],
  ['lstar','L-STAR','LMGs','L-STAR'],
  ['spitfire','M600 Spitfire','LMGs','Plunder'],
  ['rampage','Rampage','LMGs','Rampage_LMG'],
  ['3030','30-30 Repeater','Marksman','30-30_Repeater'],
  ['bocek','Bocek Compound Bow','Marksman','Bocek', [25000,'headshot',100,75,100,60,600]],
  ['g7','G7 Scout','Marksman','Cursed_Guardian'],
  ['triple','Triple Take','Marksman','Triple_Take', [25000,'hipfire',100,200,250,60,600]],
  ['charge','Charge Rifle','Snipers','Hard_Coded'],
  ['kraber','Kraber .50-Cal','Snipers','Kraber', [10000,'headshot',50,100,150,80,300]],
  ['longbow','Longbow DMR','Snipers','Through_the_Heart'],
  ['sentinel','Sentinel','Snipers','Sentinel'],
  ['eva8','EVA-8 Auto','Shotguns','EVA-8_Auto'],
  ['mastiff','Mastiff','Shotguns','Crooked_Steps'],
  ['mozambique','Mozambique','Shotguns','Rattled'],
  ['peacekeeper','Peacekeeper','Shotguns','Peacebreaker'],
  ['p2020','P2020','Pistols','Target_Acquired'],
  ['re45','RE-45 Burst','Pistols','RE-45'],
  ['wingman','Wingman','Pistols','Broken_Wing'],
];
export const WEAPONS = roster.map(([id,name,category,page,override]) => {
  const [damage,style,styleCount,ads,range,meters,kills] = override || templates[category];
  const close = meters === 10;
  return {id,name,category,source:`https://apexlegends.wiki.gg/wiki/${page}#Weapon_Mastery`,trials:[
    {id:'damage',name:'Damage done',target:damage,unit:'damage',condition:'Deal damage',reward:'Weapon badge · Tier 1',icon:'damage'},
    {id:style,name:style==='hipfire'?'Hipfire kills':'Headshot kills',target:styleCount,unit:'kills',condition:style==='hipfire'?'Get kills without aiming down sights':'Get kills with headshots',reward:'Weapon kills tracker',icon:style},
    {id:'ads',name:'ADS kills',target:ads,unit:'kills',condition:'Get kills while aiming down sights',reward:'Weapon badge · Tier 2',icon:'ads'},
    {id:'range',name:close?'Close range kills':'Long range kills',target:range,unit:'kills',condition:close?`Get kills within ${meters} meters`:`Get kills from ${meters}+ meters away`,reward:'Weapon damage tracker',icon:'range',meters},
    {id:'kills',name:'Total kills',target:kills,unit:'kills',condition:'Get kills',reward:'Legendary weapon Apex Pack',icon:'kills'},
  ]};
});
export const BY_ID = Object.fromEntries(WEAPONS.map(w=>[w.id,w]));
export const SPITFIRE_SAMPLE = {level:null,counts:{damage:30000,hipfire:14,ads:123,range:5,kills:137}};
