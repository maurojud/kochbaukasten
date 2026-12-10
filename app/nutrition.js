export const labels=['Kohlenhydrate','Protein','Fett','Ballaststoffe'];export const weights=[40,25,25,10];
export function calculate(rows,catalog){let grams=[0,0,0,0],missing=0;for(const row of rows){const f=catalog.find(x=>x.id===row.id);const n=f?.variants?.[row.variant]||f?.nutrition;if(!n){missing++;continue}n.forEach((v,i)=>grams[i]+=v*row.g/100)}return {grams,missing,kcal:grams.reduce((s,v,i)=>s+v*[4,4,9,2][i],0)}}
export function targets(settings){return [settings.kcal*settings.percent[0]/400,settings.kcal*settings.percent[1]/400,settings.kcal*settings.percent[2]/900,settings.fiber]}

export function fitCalories(rows,catalog,target){const r=calculate(rows,catalog);if(r.missing||!Number.isFinite(r.kcal)||r.kcal<=0||!Number.isFinite(target)||target<=0)return rows;const factor=target/r.kcal;return rows.map(row=>({...row,g:Math.max(0.1,Math.round(row.g*factor*10)/10)}))}
