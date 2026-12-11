import {calculate} from './nutrition.js';
export const defaultTolerance={energy:5,carbs:5,protein:3,fat:5,fiber:15};
export function tolerance(s){return {...defaultTolerance,...s.tolerance};}
export function bounds(f){return f.portionBounds;}
// Optimize reference portions, then scale all unlocked portions equally.
export function optimize(rows,catalog,s){
 const foods=rows.map(r=>catalog.find(f=>f.id===r.id));
 if(!rows.length||calculate(rows,catalog).missing||foods.some(f=>!f?.portionBounds))return {rows,message:'Keine vollständigen Nährwerte für die Optimierung.'};
 const a=foods.map((f,i)=>(f.variants?.[rows[i].variant]||f.nutrition).map(v=>v/100)), e=a.map(v=>v.reduce((z,x,j)=>z+x*[4,4,9,2][j],0));
 const free=rows.map((r,i)=>i).filter(i=>!rows[i].locked), fixed=rows.reduce((z,r,i)=>z+(r.locked?r.g*e[i]:0),0), target=s.kcal-fixed;
 if(!free.length||target<=0)return {rows,message:Math.abs(target)<1e-8?'Kalorienziel bereits erreicht.':'Kalorienziel mit den fixierten Mengen nicht erreichbar.'};
 // Share one reference portion per group; extras and complete meals remain independent.
 const counts=new Map(); for(const f of foods)if(['side','protein','sauce','vegetable'].includes(f.portionGroup))counts.set(f.portionGroup,(counts.get(f.portionGroup)||0)+1);
 const share=foods.map(f=>1/(counts.get(f.portionGroup)||1));
 const lo=foods.map((f,i)=>f.portionBounds.min*share[i]),hi=foods.map((f,i)=>f.portionBounds.max*share[i]),x=rows.map((r,i)=>r.locked?r.g:Math.max(lo[i],Math.min(hi[i],foods[i].portion*share[i])));
 const factor=()=>target/free.reduce((z,i)=>z+x[i]*e[i],0);
 if(!Number.isFinite(factor()))return {rows,message:'Keine skalierbare Energie vorhanden.'};
 const loss=()=>{const k=factor(),g=[0,0,0,0];for(let i=0;i<x.length;i++)for(let j=0;j<4;j++)g[j]+=a[i][j]*x[i]*(rows[i].locked?1:k);const m=g.slice(0,3).map((v,j)=>v*[4,4,9][j]),total=m.reduce((z,v)=>z+v,0);return m.reduce((z,v,j)=>z+(100*v/Math.max(total,1e-9)-s.percent[j])**2,0)+.25*Math.max(0,100*(1-g[3]/Math.max(s.fiber,.01))-tolerance(s).fiber)**2;};
 for(let sweep=0;sweep<100;sweep++){const before=loss();for(const i of free){let best=x[i],score=loss(),l=lo[i],h=hi[i];const test=v=>{x[i]=v;const q=loss();if(q<score){score=q;best=v;}return q;};test(l);test(h);for(let j=0;j<32;j++){const c=(2*l+h)/3,d=(l+2*h)/3;if(test(c)<test(d))h=d;else l=c;}x[i]=best;}if(before-loss()<1e-8)break;}
 const k=factor();return {rows:rows.map((r,i)=>({...r,g:r.locked?r.g:x[i]*k})),message:`Zusammensetzung optimiert; freie Mengen proportional auf ${s.kcal} kcal skaliert (Faktor ${k.toFixed(2)}).`};
}
export function assessment(rows,catalog,s){const r=calculate(rows,catalog),t=tolerance(s),m=r.grams.slice(0,3).map((v,i)=>v*[4,4,9][i]),sum=m.reduce((a,b)=>a+b,0);return [{name:'Energie',value:r.kcal,target:s.kcal,unit:'kcal',ok:Math.abs(r.kcal/s.kcal-1)<=t.energy/100},...m.map((v,i)=>({name:['Kohlenhydrate','Protein','Fett'][i],value:sum?100*v/sum:0,target:s.percent[i],unit:'%',ok:!!sum&&Math.abs(100*v/sum-s.percent[i])<=[t.carbs,t.protein,t.fat][i]})),{name:'Ballaststoffe',value:r.grams[3],target:s.fiber,unit:'g',ok:r.grams[3]>=s.fiber*(1-t.fiber/100)}].map(a=>({...a,ok:!r.missing&&a.ok}));}
