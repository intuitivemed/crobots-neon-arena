import test from 'node:test';import assert from 'node:assert/strict';
import {PRESETS,MAX_MATCH_ROBOTS,newMatch} from '../public/engine.js';
import {countRobots,normalizeCount,presetLineup,addPreset,expandLineup} from '../public/lineup.js';
test('arbitrary roster sizes and repeated preset copies',()=>{
 for(const n of [2,3,4,5,7,17,99,317,1000])assert.equal(countRobots(presetLineup(n)),n);
 const rows=presetLineup(4).map(r=>({...r,qty:0}));addPreset(rows,0,5);addPreset(rows,2,3);
 const entries=expandLineup(rows);assert.equal(entries.length,8);assert.equal(entries.filter(x=>x.code===PRESETS[0].code).length,5);assert.equal(entries.filter(x=>x.code===PRESETS[2].code).length,3);
 const match=newMatch(entries,42);assert.equal(match.bots.length,8);assert.equal(new Set(match.bots.map(b=>b.name)).size,8);
 assert.equal(new Set(match.bots.map(b=>b.vm)).size,8);
});
test('one type, one thousand independent copies and bounds',()=>{
 let rows=[];addPreset(rows,0,MAX_MATCH_ROBOTS);const entries=expandLineup(rows);assert.equal(entries.length,1000);assert.equal(new Set(entries.map(r=>r.name)).size,1000);assert.throws(()=>addPreset(rows,0,1));assert.throws(()=>expandLineup([]));assert.equal(normalizeCount('17.8'),17);
});
test('repeated saved program names are numbered across groups',()=>{
 const entries=expandLineup([{name:'My robot',code:PRESETS[0].code,qty:2},{name:'My robot',code:PRESETS[1].code,qty:2}]);assert.deepEqual(entries.map(x=>x.name),['My robot #1','My robot #2','My robot #3','My robot #4']);
});
test('mass page controls build an eight-robot duplicate lineup',async()=>{
 const els=new Map(),messages=[];
 class Element{constructor(){this.children=[];this.value='';this.style={};this.textContent='';this.disabled=false;}append(...a){this.children.push(...a)}replaceChildren(){this.children=[]}setAttribute(){}addEventListener(){}getContext(){return new Proxy({},{get:()=>()=>{}})}}
 globalThis.innerWidth=1200;globalThis.document={getElementById(id){if(!els.has(id))els.set(id,new Element());return els.get(id)},createElement(){return new Element()}};
 globalThis.Worker=class{postMessage(data){messages.push(data)}terminate(){}};
 const el=id=>document.getElementById(id);
 el('massSeed').value='42';el('randomSeed').checked=true;el('settingsScreen').hidden=true;el('quickSize').value='17';
 await import('../public/mass.js');assert.equal(messages[0].type,'init');assert.equal(messages[0].entries.length,6);assert.equal(messages[0].entries[3].name,"Metronome");assert.equal(messages[0].entries[4].name,"Pinwheel");assert.equal(messages[0].entries[5].name,"Cornerman");assert.ok(!messages[0].entries.some(e=>e.name==="SharpShooter"));
 const firstSeed=messages[0].seed;assert.ok(firstSeed>=1&&firstSeed<=9999999);
 el('massReset').onclick();assert.notEqual(messages.at(-1).seed,firstSeed);
 el('openSettings').onclick();assert.equal(el('settingsScreen').hidden,false);assert.equal(el('arenaScreen').hidden,true);
 el('randomSeed').checked=false;el('randomSeed').onchange();assert.equal(el('massSeed').disabled,false);el('massSeed').value='314159';
 el('balanced').onclick();assert.match(el('total').textContent,/17 robots/);
 el('clear').onclick();assert.equal(el('setup').disabled,true);
 el('presetChoice').value='0';el('presetQty').value='5';el('addPreset').onclick();
 el('presetChoice').value='2';el('presetQty').value='3';el('addPreset').onclick();
 assert.match(el('total').textContent,/8 robots/);assert.equal(el('setup').disabled,false);
 el('setup').onclick();const init=messages.at(-1);assert.equal(init.type,'init');assert.equal(init.entries.length,8);assert.equal(init.seed,314159);assert.equal(el('settingsScreen').hidden,true);assert.equal(el('arenaScreen').hidden,false);assert.equal(init.entries.filter(x=>x.code===PRESETS[0].code).length,5);
 delete globalThis.document;delete globalThis.Worker;delete globalThis.innerWidth;
});

test('main arena has six active defaults and optional SharpShooter remains selectable',()=>{
 const rows=presetLineup();assert.equal(countRobots(rows),6);
 assert.equal(rows.find(r=>r.name==='SharpShooter').qty,0);
 assert.ok(!expandLineup(rows).some(r=>r.name==='SharpShooter'));
 assert.equal(presetLineup(17).find(r=>r.name==='SharpShooter').qty,0);
 addPreset(rows,1,1);assert.equal(countRobots(rows),7);
 assert.ok(expandLineup(rows).some(r=>r.name==='SharpShooter'));
});
