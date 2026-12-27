import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {newGameSeed,normalizeSeed,MAX_SEED} from '../public/arena-settings.js';
test('new match seed is in range and never immediately repeats',()=>{
 assert.equal(newGameSeed(1,()=>0),2);assert.equal(newGameSeed(MAX_SEED,()=>0.9999999999),1);
 assert.equal(normalizeSeed('314159'),314159);assert.equal(normalizeSeed(-1),1);assert.equal(normalizeSeed(1e20),MAX_SEED);
});
test('root and bookmarked arena show the same arena-first page without setup visible',()=>{
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 assert.equal(html,readFileSync(new URL('../public/mass.html',import.meta.url),'utf8'));
 assert.match(html,/id="settingsScreen"[^>]* hidden/);assert.match(html,/id="randomSeed"[^>]* checked/);
 assert.match(html,/<option value="map" selected>Overhead/);assert.match(html,/href=".\/workshop.html"/);
 assert.ok(html.indexOf('id="arenaScreen"')<html.indexOf('id="settingsScreen"'));
 const workshop=readFileSync(new URL('../public/workshop.html',import.meta.url),'utf8');
 assert.match(workshop,/id="workshopCode"/);assert.match(workshop,/id="testSlot"[\s\S]*?<option value="6">7<\/option>/);
});
