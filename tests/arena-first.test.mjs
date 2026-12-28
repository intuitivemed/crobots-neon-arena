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
 assert.match(html,/aria-label="Overhead view of the fictional game board"/);assert.doesNotMatch(html,/id="massView"|id="mass3d"|Classic 3D/);assert.match(html,/id="matchFeed"/);assert.match(html,/arena-legend/);
 const renderer=readFileSync(new URL('../public/mass.js',import.meta.url),'utf8');assert.doesNotMatch(renderer,/mass-classic|classicWanted|massView\b/);assert.match(html,/href=".\/workshop.html"/);
 assert.ok(html.indexOf('id="arenaScreen"')<html.indexOf('id="settingsScreen"'));
 const workshop=readFileSync(new URL('../public/workshop.html',import.meta.url),'utf8');
 assert.match(workshop,/id="workshopCode"/);assert.match(workshop,/id="testSlot"/);
});

test('premium fixed overhead is available only for small matches, with explicit and automatic 2D fallback',async()=>{
 const {wantsPremiumRenderer,PREMIUM_MODEL_LIMIT}=await import('../public/arena-settings.js');
 assert.equal(PREMIUM_MODEL_LIMIT,16);assert.equal(wantsPremiumRenderer('auto',6),true);assert.equal(wantsPremiumRenderer('auto',16),true);assert.equal(wantsPremiumRenderer('auto',17),false);assert.equal(wantsPremiumRenderer('auto',1000),false);assert.equal(wantsPremiumRenderer('2d',6),false);assert.equal(wantsPremiumRenderer('auto',6,false),false);
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');assert.match(html,/id="premiumCanvas" aria-hidden="true" hidden/);assert.match(html,/id="rendererChoice"/);assert.equal(html,readFileSync(new URL('../public/mass.html',import.meta.url),'utf8'));
 const source=readFileSync(new URL('../public/overhead-3d.js',import.meta.url),'utf8');assert.match(source,/OrthographicCamera/);assert.match(source,/camera\.up\.set\(0,0,-1\)/);assert.doesNotMatch(source,/OrbitControls|pointerdown|addEventListener\('wheel'/);assert.match(source,/webglcontextlost/);
});
