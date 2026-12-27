import test from 'node:test';import assert from 'node:assert/strict';import {createArenaSound} from '../public/arena-sound.js';
test('arcade audio unlock, cues, and mute use bounded oscillator calls',async()=>{
 let started=0,resumed=0;const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}});
 class Audio{constructor(){this.state='suspended';this.currentTime=1;this.destination={}}createGain(){return {gain:param(),connect(){}}}createDynamicsCompressor(){return {connect(){}}}createOscillator(){return {frequency:param(),connect(){},start(){started++},stop(){}}}async resume(){resumed++;this.state='running'}}
 globalThis.window={AudioContext:Audio};try{const s=createArenaSound();assert.equal(await s.unlock(),true);assert.equal(resumed,1);assert.equal(started,1);s.play({scan:true,fire:true,impact:true,destroy:true});assert.equal(started,5);s.play({scan:true,fire:true,impact:true,destroy:true});assert.equal(started,5);s.setEnabled(false);s.test();assert.equal(started,5);s.setEnabled(true);s.test();assert.equal(started,6)}finally{delete globalThis.window}
});
