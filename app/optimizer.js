import {calculate} from './nutrition.js';
export const defaultTolerance={energy:5,carbs:5,protein:3,fat:5,fiber:15};
export function tolerance(s){return {...defaultTolerance,...s.tolerance};}
export function bounds(f){return f.portionBounds;}
// Optimize on the exact-energy plane, with soft portion bounds only if necessary.
export function optimize(rows,catalog,s,mode='balanced'){
 const foods=rows.map(r=>catalog.find(f=>f.id===r.id));
 if(!rows.length||calculate(rows,catalog).missing||foods.some(f=>!f?.portionBounds))return {rows,message:'Keine vollständigen Nährwerte für die Optimierung.'};
 const E=s.kcal,t=tolerance(s), n=rows.length,p=foods.map(f=>f.portion), a=foods.map((f,i)=>(f.variants?.[rows[i].variant]||f.nutrition).map(v=>v/100)), e=a.map(v=>v.reduce((z,x,j)=>z+x*[4,4,9,2][j],0));
 const free=rows.map((r,i)=>i).filter(i=>!rows[i].locked&&e[i]>0), fixed=rows.reduce((z,r,i)=>z+(free.includes(i)?0:r.g*e[i]),0), target=E-fixed;
 if(!free.length||target<=0)return {rows,message:'Kalorienziel mit den fixierten Mengen nicht erreichbar.'};
 const lo=foods.map(f=>f.portionBounds.min),hi=foods.map(f=>f.portionBounds.max), sum=(v)=>free.reduce((z,i)=>z+v[i]*e[i],0), feasible=target>=sum(lo)-1e-8&&target<=sum(hi)+1e-8;
 const L=lo.map((v,i)=>feasible?v:0.1), H=hi.map((v,i)=>feasible?v:Math.max(v,target/e[i]||v));
 if(target<sum(L))return {rows,message:'Kalorienziel mit den fixierten Mengen nicht erreichbar.'};
 const x=rows.map(r=>r.g), clamp=(v,i)=>Math.max(L[i],Math.min(H[i],v));
 let l=0,h=Math.max(1,...free.map(i=>H[i]/Math.max(.1,x[i])));for(let k=0;k<90;k++){let m=(l+h)/2;if(free.reduce((z,i)=>z+e[i]*clamp(x[i]*m,i),0)<target)l=m;else h=m;}for(const i of free)x[i]=clamp(x[i]*(l+h)/2,i);
 const loss=()=>{let g=[0,0,0,0];for(let i=0;i<n;i++)for(let j=0;j<4;j++)g[j]+=a[i][j]*x[i];let m=g.slice(0,3).map((v,j)=>v*[4,4,9][j]),total=m.reduce((z,v)=>z+v,0),v=0;for(let j=0;j<3;j++){let d=Math.abs(100*m[j]/Math.max(total,1e-9)-s.percent[j]);v+=Math.max(0,d-(mode==='nutrient'?0:[t.carbs,t.protein,t.fat][j]))**2;}v+=Math.max(0,100*(1-g[3]/Math.max(s.fiber,.01))-(mode==='nutrient'?0:t.fiber))**2*.25;for(const i of free)v+=10000*(Math.max(0,lo[i]-x[i],x[i]-hi[i])/p[i])**2;return v;};
 if(mode!=='proportional')for(let sweep=0;sweep<150;sweep++){let before=loss();for(let u=0;u<free.length;u++)for(let v=u+1;v<free.length;v++){let i=free[u],j=free[v],xi=x[i],xj=x[j],ratio=e[i]/e[j],left=Math.max(L[i]-xi,(xj-H[j])/ratio),right=Math.min(H[i]-xi,(xj-L[j])/ratio);const f=d=>{x[i]=xi+d;x[j]=xj-d*ratio;return loss()};let best=0,bestLoss=f(0);for(let k=0;k<36;k++){let c=(2*left+right)/3,d=(left+2*right)/3;if(f(c)<f(d))right=d;else left=c;}let mid=(left+right)/2;if(f(mid)<bestLoss)best=mid;f(best);}if(before-loss()<1e-8)break;}
 // Round to tenths, then correct residual energy without changing locked rows.
 for(const i of free)x[i]=clamp(Math.round(x[i]*10)/10,i);let residual=target-sum(x);for(const i of free){let old=x[i];x[i]=clamp(old+residual/e[i],i);residual-=(x[i]-old)*e[i];}
 return {rows:rows.map((r,i)=>({...r,g:free.includes(i)?Math.round(x[i]*1e6)/1e6:r.g})),message:feasible?'Kalorienziel erreicht; Portionsgrenzen eingehalten.':'Kalorienziel erreicht; Portionsgrenzen mussten überschritten oder unterschritten werden.'};
}
export function assessment(rows,catalog,s){const r=calculate(rows,catalog),t=tolerance(s),m=r.grams.slice(0,3).map((v,i)=>v*[4,4,9][i]),sum=m.reduce((a,b)=>a+b,0);return [{name:'Energie',value:r.kcal,target:s.kcal,unit:'kcal',ok:Math.abs(r.kcal/s.kcal-1)<=t.energy/100},...m.map((v,i)=>({name:['Kohlenhydrate','Protein','Fett'][i],value:sum?100*v/sum:0,target:s.percent[i],unit:'%',ok:!!sum&&Math.abs(100*v/sum-s.percent[i])<=[t.carbs,t.protein,t.fat][i]})),{name:'Ballaststoffe',value:r.grams[3],target:s.fiber,unit:'g',ok:r.grams[3]>=s.fiber*(1-t.fiber/100)}].map(a=>({...a,ok:!r.missing&&a.ok}));}
