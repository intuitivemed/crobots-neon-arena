// Compatibility facade for consumers of the original module.
// Game logic lives in simulation.js; stock program source is in bot-programs.js.
export * from './simulation.js';
export {PRESETS,upgradeRoster} from './bot-programs.js';
export {COLORS,BOT_CATALOG} from './bot-catalog.js';
import {newMatch as createMatch} from './simulation.js';
import {botColor} from './bot-catalog.js';
// Preserve legacy state shape for old external callers; renderers no longer depend on it.
export function newMatch(entries,seed){const m=createMatch(entries,seed);for(const bot of m.bots)bot.color=botColor(bot.id);return m;}
