export const seasons=[['current','Aktuelle Saison'],['spring','Frühling'],['summer','Sommer'],['autumn','Herbst'],['winter','Winter'],['all','Ganzjährig']];
export const diets=[['vegetarisch','Vegetarisch'],['vegan','Vegan']];
export function toggle(set,key){if(set.has(key))set.delete(key);else set.add(key)}
export function matches(f,season,diet,month=new Date().getMonth()+1){const m=f.filters?.months||[],d=f.filters?.diet||[];const groups={current:[month],spring:[3,4,5],summer:[6,7,8],autumn:[9,10,11],winter:[12,1,2]};return (!season.size||[...season].some(s=>s==='all'?m.length===12:groups[s]?.some(x=>m.includes(x))))&&(!diet.size||[...diet].some(x=>d.includes(x)))}
