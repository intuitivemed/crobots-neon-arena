// A fresh random game seed for every new match, without repeating the current seed.
export const MAX_SEED=9999999;
export function normalizeSeed(value){return Math.max(1,Math.min(MAX_SEED,Math.floor(Number(value)||42)))}
export function newGameSeed(previous=0,random=Math.random){
 const seed=Math.min(MAX_SEED,Math.max(1,Math.floor(random()*MAX_SEED)+1));
 return seed===previous?(seed%MAX_SEED)+1:seed;
}
