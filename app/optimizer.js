import {calculate} from './nutrition.js';
export const defaultTolerance={energy:5,carbs:5,protein:3,fat:5,fiber:15};
export function tolerance(s){return {...defaultTolerance,...s.tolerance};}
export function bounds(f){return f.portionBounds;}
// Convex squared hinge losses on linear nutrient constraints, plus portion regularization.
export function optimize(rows,catalog,s,mode='balanced'){
 const foods=rows.map(r=>catalog.find(f=>f.id===r.id));
 if(!rows.length||calculate(rows,catalog).missing||foods.some(f=>!f?.portionBounds))return {rows,message:'Keine vollständigen Nährwerte für die Optimierung.'};
 const t=tolerance(s), E=s.kcal, n=rows.length, p=foods.map(f=>f.portion), lo=foods.map((f,i)=>rows[i].locked?rows[i].g/p[i]:f.portionBounds.min/p[i]), hi=foods.map((f,i)=>rows[i].locked?rows[i].g/p[i]:f.portionBounds.max/p[i]);
 const nutrients=foods.map((f,i)=>(f.variants?.[rows[i].variant]||f.nutrition).map(v=>v*p[i]/100));
 const energy=nutrients.map(a=>a.reduce((sum,v,j)=>sum+v*[4,4,9,2][j],0));
 const macro=nutrients.map(a=>a.slice(0,3).map((v,j)=>v*[4,4,9][j]));
 const constraints=[];const add=(a,b,w)=>constraints.push({a,b,w});
 add(energy.map(v=>v/E),1+t.energy/100,100);add(energy.map(v=>-v/E),-1+t.energy/100,100);
 if(mode!=='proportional'){
 for(let j=0;j<3;j++){const tol=[t.carbs,t.protein,t.fat][j],low=Math.max(0,s.percent[j]-tol)/100,high=Math.min(100,s.percent[j]+tol)/100;const total=macro.map(a=>a.reduce((x,y)=>x+y,0));add(macro.map((a,i)=>(a[j]-high*total[i])/E),0,35);add(macro.map((a,i)=>(low*total[i]-a[j])/E),0,35);}
 add(nutrients.map(a=>-a[3]/s.fiber),-(1-t.fiber/100),5);
 }
 const reg=mode==='nutrient'?.002:.12;
 const clamp=(v,i)=>Math.max(lo[i],Math.min(hi[i],v));
 if(mode==='proportional'){
 let a=0,b=Math.max(1,...hi.map((v,i)=>v*p[i]/rows[i].g));for(let k=0;k<70;k++){const m=(a+b)/2;const total=energy.reduce((sum,v,i)=>sum+v*clamp(rows[i].g/p[i]*m,i),0);if(total<E)a=m;else b=m;}return {rows:rows.map((r,i)=>({...r,g:r.locked?r.g:Math.round(clamp(r.g/p[i]*(a+b)/2,i)*p[i]*10)/10})),message:'Proportionale Anpassung innerhalb der Portionsgrenzen.'};}
 let x=p.map((_,i)=>clamp(1,i));
 const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
 // Exact one-dimensional minimization by monotone derivative bisection.
 for(let sweep=0;sweep<500;sweep++){let delta=0;for(let i=0;i<n;i++){if(lo[i]===hi[i])continue;const offsets=constraints.map(c=>dot(c.a,x)-c.a[i]*x[i]-c.b);const derivative=v=>reg*(v-1)+constraints.reduce((sum,c,j)=>sum+c.w*c.a[i]*Math.max(0,offsets[j]+c.a[i]*v),0);let a=lo[i],b=hi[i];for(let k=0;k<32;k++){const m=(a+b)/2;if(derivative(m)>0)b=m;else a=m;}const v=(a+b)/2;delta=Math.max(delta,Math.abs(v-x[i]));x[i]=v;}if(delta<1e-7)break;}
 return {rows:rows.map((r,i)=>({...r,g:r.locked?r.g:Math.max(foods[i].portionBounds.min,Math.min(foods[i].portionBounds.max,Math.round(x[i]*p[i]/5)*5))})),message:'Mengen innerhalb der Portionsgrenzen optimiert.'};
}
export function assessment(rows,catalog,s){const r=calculate(rows,catalog),t=tolerance(s),m=r.grams.slice(0,3).map((v,i)=>v*[4,4,9][i]),sum=m.reduce((a,b)=>a+b,0);return [{name:'Energie',value:r.kcal,target:s.kcal,unit:'kcal',ok:Math.abs(r.kcal/s.kcal-1)<=t.energy/100},...m.map((v,i)=>({name:['Kohlenhydrate','Protein','Fett'][i],value:sum?100*v/sum:0,target:s.percent[i],unit:'%',ok:!!sum&&Math.abs(100*v/sum-s.percent[i])<=[t.carbs,t.protein,t.fat][i]})),{name:'Ballaststoffe',value:r.grams[3],target:s.fiber,unit:'g',ok:r.grams[3]>=s.fiber*(1-t.fiber/100)}].map(a=>({...a,ok:!r.missing&&a.ok}));}
