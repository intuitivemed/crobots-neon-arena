// Stock-character presentation metadata, keyed by stable preset name.
import {PRESETS,upgradeRoster} from './bot-programs.js';
export {PRESETS,upgradeRoster};
const profilesByName={
 'SHARK':{color:'#55efdf',title:'The Hunter',description:'Searches for virtual board echoes, checks a narrower sector and uses the existing game prediction option; approaches distant pieces faster and conserves fuel nearby.',speed:'10% searching · distance-based pursuit'},
 'SharpShooter':{color:'#ff985a',title:'The Marksman',description:'Uses a broad game scan, followed by a narrower check. Two recent observations can produce a predicted board position; otherwise it uses the original game action.',speed:'100% throttle'},
 'PHANTOM':{color:'#bc93ff',title:'The Evader',description:'Keeps track of recent virtual board echoes and refines them with smaller sectors. Periodically checks the full board and uses short edge-avoidance checks. Saves finite game fuel by requesting less drive when opponents are farther away.',speed:'Distance-based throttle · 0–100%'},
 'PERIZOOM':{color:'#f1d35f',title:'The Perimeter Runner',description:'Circles the fictional arena at a steady 50% cruise with a tighter five-unit turn margin. Observes only the inward game-board quadrant in corners and half-board along sides.',speed:'50% cruising throttle'},
 'Metronome':{color:'#8ee77c',title:'The Metronome',description:'User-contributed virtual arena program with a fixed-beat design. Original source and timing fillers are preserved.',speed:'100% throttle'},
 'Pinwheel':{color:'#ef74c9',title:'The Pinwheel',description:'A virtual board-game challenger with a distinctive looping movement pattern.',speed:'Dynamic throttle'},
 'Cornerman':{color:'#69b6ff',title:'The Cornerman',description:'Moves into the nearest game-board corner, then follows a small looping route while observing a 90° inward sector.',speed:'50% approach · 100% corner loop'}
};
export const BOT_CATALOG=PRESETS.map(p=>({name:p.name,code:p.code,profile:profilesByName[p.name]||{color:"#7e9ab0",title:p.name,description:"Custom fictional game character.",speed:"Program controlled"}}));
export const COLORS=BOT_CATALOG.map(p=>p.profile.color);
export function botColor(id){return COLORS[id%COLORS.length]||'#7e9ab0'}
