import {PRESETS} from './bot-programs.js';
import {MAX_MATCH_ROBOTS} from './simulation.js';

// Match roster only: one independent virtual game piece per copy.
export const countRobots=rows=>rows.reduce((sum,row)=>sum+row.qty,0);
export function normalizeCount(value,min=0,max=MAX_MATCH_ROBOTS){
 const n=Number(value);
 return Number.isFinite(n)?Math.max(min,Math.min(max,Math.floor(n))):min;
}
export function presetLineup(total=PRESETS.length){
 const n=normalizeCount(total,2);
 return PRESETS.map((r,i)=>({...r,kind:'Preset',key:'preset-'+i,qty:Math.floor(n/PRESETS.length)+(i<n%PRESETS.length?1:0)}));
}
export function addPreset(rows,index,quantity){
 if(!Number.isInteger(index)||!PRESETS[index])throw Error('Choose a preset.');
 const qty=normalizeCount(quantity,1);
 if(countRobots(rows)+qty>MAX_MATCH_ROBOTS)throw Error('Lineup cannot exceed '+MAX_MATCH_ROBOTS+' robots.');
 const key='preset-'+index,found=rows.find(r=>r.key===key);
 if(found)found.qty+=qty;else rows.push({...PRESETS[index],kind:'Preset',key,qty});
 return rows;
}
export function expandLineup(rows){
 const count=countRobots(rows);
 if(!Number.isInteger(count)||count<2||count>MAX_MATCH_ROBOTS||rows.some(r=>!Number.isInteger(r.qty)||r.qty<0))throw Error('Choose between 2 and '+MAX_MATCH_ROBOTS+' robots.');
 const entries=[],nameTotals=new Map(),ordinals=new Map();
 for(const row of rows)nameTotals.set(row.name,(nameTotals.get(row.name)||0)+row.qty);
 rows.forEach((r,group)=>{
  for(let i=0;i<r.qty;i++){
   const ordinal=(ordinals.get(r.name)||0)+1;ordinals.set(r.name,ordinal);
   entries.push({name:nameTotals.get(r.name)>1?r.name+' #'+ordinal:r.name,code:r.code,group});
  }
 });
 return entries;
}
