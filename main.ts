import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {Cube,compose,formatMoves,inverse,moves,parseFacelets,rotate} from './cube.ts';
import {buildTables,phase2,rank,twist,flip,slice} from './tables.ts';

const tables=buildTables();
// Opposite faces commute. Give consecutive opposite turns one canonical order.
function successors(alphabet:number[]){
  return Array.from({length:7},(_,last)=>alphabet.map((m,i)=>({m,i}))
    .filter(({m})=>Math.floor(m/3)!==last && !(last<6 && last-3===Math.floor(m/3)))
    .map(({i})=>i));
}
const allMoves=successors(moves.map((_,m)=>m)), subgroupMoves=successors(phase2);
const NODE_BUDGET=12_000_000;
function search(cube:Cube,limit:number,budget:number){
  const {t,f,s,c,e,z,ts,fs,tf,cz,ez}=tables;
  const path:number[]=[];
  let nodes=0;
  function second(cp:number,ep:number,sp:number,left:number,last:number):boolean{
    if(!cp&&!ep&&!sp) return true;
    if(!left) return false;
    for(const k of subgroupMoves[last]){
      if(nodes>=budget) return false;
      nodes++;
      const nc=c[cp*10+k], nz=z[sp*10+k];
      if(cz[nc*24+nz]>=left) continue;
      const ne=e[ep*10+k];
      if(ez[ne*24+nz]>=left) continue;
      const m=phase2[k];
      path.push(m);
      if(second(nc,ne,nz,left-1,Math.floor(m/3))) return true;
      path.pop();
    }
    return false;
  }
  function finish(last:number){
    let state=cube;
    for(const m of path) state=compose(state,moves[m]);
    const cp=rank(state.cp),ep=rank(state.ep.slice(0,8)),sp=rank(state.ep.slice(8).map(x=>x-8));
    for(let d=Math.max(cz[cp*24+sp],ez[ep*24+sp]);d<=limit-path.length && nodes<budget;d++){
      nodes++;
      if(second(cp,ep,sp,d,last)) return true;
    }
    return false;
  }
  function first(tw:number,fl:number,sl:number,left:number,last:number):boolean{
    if(!left) return finish(last);
    for(const m of allMoves[last]){
      if(nodes>=budget) return false;
      nodes++;
      const nt=t[tw*18+m], ns=s[sl*18+m];
      if(ts[nt*495+ns]>=left) continue;
      const nf=f[fl*18+m];
      if(fs[nf*495+ns]>=left || tf[nt*2048+nf]>=left) continue;
      path.push(m);
      if(first(nt,nf,ns,left-1,Math.floor(m/3))) return true;
      path.pop();
    }
    return false;
  }
  const tw=twist(cube.co),fl=flip(cube.eo),sl=slice(cube.ep);
  for(let d=Math.max(ts[tw*495+sl],fs[fl*495+sl],tf[tw*2048+fl]);d<=limit && nodes<budget;d++){
    nodes++;
    if(first(tw,fl,sl,d,6)) return {solution:path,nodes};
  }
  return {solution:null,nodes};
}
function solve(cube:Cube){
  let best:number[]|null=null;
  let frame=cube;
  for(let axis=0;axis<3;axis++){
    for(const backwards of [false,true]){
      const start=backwards?inverse(frame):frame;
      let remaining=NODE_BUDGET/6;
      while(remaining>0){
        const result=search(start,best===null?24:best.length-1,remaining);
        remaining-=result.nodes;
        if(!result.solution) break;
        let seq=result.solution.map(m=>{
          const face=Math.floor(m/3);
          return (Math.floor(face/3)*3+(face%3+3-axis)%3)*3+m%3;
        });
        if(backwards) seq=seq.reverse().map(m=>m-m%3+2-m%3);
        best=seq;
      }
    }
    frame=rotate(frame);
  }
  if(!best) throw Error('No solution within budget');
  return best;
}
const input=process.env.MAKEFUN_INPUT_DIR??'/input', output=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(let i=1;i<=10;i++){
  const id='i'+String(i).padStart(3,'0');
  const cube=parseFacelets(readFileSync(join(input,id,'cube.txt'),'utf8'));
  const solution=solve(cube);
  const final=solution.reduce((state,m)=>compose(state,moves[m]),cube);
  if(final.cp.some((p,i)=>p!==i||final.co[i]) || final.ep.some((p,i)=>p!==i||final.eo[i])) throw Error('Invalid solution');
  mkdirSync(join(output,id),{recursive:true});
  writeFileSync(join(output,id,'solution.txt'),formatMoves(solution)+'\n');
  console.log(id,solution.length);
}
