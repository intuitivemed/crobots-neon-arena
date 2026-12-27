import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as sim from '../public/simulation.js';
import * as compat from '../public/engine.js';
import {PRESETS} from '../public/bot-programs.js';
import {BOT_CATALOG,COLORS} from '../public/bot-catalog.js';
import {populateOptions} from '../public/ui-selectors.js';

test('simulation is pure and catalog metadata is keyed to each game program',()=>{
 const s=readFileSync(new URL('../public/simulation.js',import.meta.url),'utf8');
 assert.doesNotMatch(s,/\bimport\s|\bdocument\.|\bwindow\.|\bPRESETS\b|\bCOLORS\b/);
 assert.deepEqual(BOT_CATALOG.map(p=>({name:p.name,code:p.code})),PRESETS);
 assert.equal(COLORS.length,PRESETS.length);
 for(const p of BOT_CATALOG){assert.ok(p.profile.title);assert.ok(sim.compile(p.code).length)}
});
test('legacy facade and pure simulation have identical virtual game outcomes',()=>{
 for(const seed of [42,314159,92731]){
  const a=sim.newMatch(PRESETS,seed),b=compat.newMatch(PRESETS,seed);
  assert.equal('color' in a.bots[0],false);assert.ok(b.bots[0].color);
  while(!a.over)sim.step(a);while(!b.over)compat.step(b);
  assert.deepEqual(sim.result(a),compat.result(b));
 }
});
test('dropdown choices derive from catalog and keep previous selection',()=>{
 const oldDoc=globalThis.document;
 const select={value:'2',children:[],replaceChildren(){this.children=[]},append(el){this.children.push(el)}};
 globalThis.document={createElement:()=>({})};
 try{populateOptions(select,BOT_CATALOG.map((p,i)=>[String(i),p.name]));
 assert.equal(select.children.length,PRESETS.length);assert.equal(select.value,'2');assert.equal(select.children.at(-1).textContent,'Cornerman');}
 finally{globalThis.document=oldDoc}
});
