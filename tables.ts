import {identity,moves} from './cube.ts';

export const phase2=[0,1,2,4,7,9,10,11,13,16];
export const twist=(v:number[])=>v.slice(0,7).reduce((n,x)=>3*n+x,0);
export const flip=(v:number[])=>v.slice(0,11).reduce((n,x)=>2*n+x,0);
const populations=new Uint8Array(4096);
for(let i=1;i<4096;i++) populations[i]=1+populations[i&(i-1)];
const masks:number[]=[];
const maskRank=new Uint16Array(4096);
// Descending order assigns zero to the solved slice mask (bits 8..11).
for(let m=4095;m>=0;m--) if(populations[m]===4){maskRank[m]=masks.length; masks.push(m);}
export const slice=(ep:number[])=>maskRank[ep.reduce((mask,p,i)=>mask|((p>=8?1:0)<<i),0)];
export function rank(p:number[]) {
  let remaining=(1<<p.length)-1, n=0;
  for(let i=0;i<p.length;i++){
    const bit=1<<p[i];
    n=n*(p.length-i)+populations[remaining&(bit-1)];
    remaining^=bit;
  }
  return n;
}
function unrank(n:number,size:number){
  const digits=identity(size), available=identity(size);
  for(let i=size-1;i>=0;i--){ digits[i]=n%(size-i); n=Math.floor(n/(size-i)); }
  return digits.map(d=>available.splice(d,1)[0]);
}
function transitions<T>(count:number,alphabet:number[],decode:(i:number)=>T,advance:(v:T,m:number)=>number){
  const table=new Uint16Array(count*alphabet.length);
  let i=0;
  for(let n=0;n<count;n++){
    const state=decode(n);
    for(const move of alphabet) table[i++]=advance(state,move);
  }
  return table;
}
function orientations(n:number,width:number,base:number){
  const v=Array(width).fill(0);
  let sum=0;
  for(let i=width-2;i>=0;i--){sum+=(v[i]=n%base); n=Math.floor(n/base);}
  v[width-1]=(base-sum%base)%base;
  return v;
}
// Breadth-first distances in each product of two projected coordinates.
function distances(a:Uint16Array,b:Uint16Array,degree:number){
  const width=b.length/degree, size=a.length/degree*width;
  const depth=new Uint8Array(size).fill(255), queue=new Uint32Array(size);
  depth[0]=0;
  let end=1;
  for(let head=0;head<end;head++){
    const id=queue[head], ai=Math.floor(id/width)*degree, bi=(id%width)*degree;
    const nextDepth=depth[id]+1;
    for(let m=0;m<degree;m++){
      const next=a[ai+m]*width+b[bi+m];
      if(depth[next]===255){depth[next]=nextDepth;queue[end++]=next;}
    }
  }
  if(end!==size) throw Error('Disconnected coordinate table');
  return depth;
}
export function buildTables(){
  const all=identity(18);
  const t=transitions(2187,all,n=>orientations(n,8,3),(v,m)=>{
    const q=moves[m]; let n=0;
    for(let i=0;i<7;i++) n=3*n+(v[q.cp[i]]+q.co[i])%3;
    return n;
  });
  const f=transitions(2048,all,n=>orientations(n,12,2),(v,m)=>{
    const q=moves[m]; let n=0;
    for(let i=0;i<11;i++) n=2*n+(v[q.ep[i]]^q.eo[i]);
    return n;
  });
  const s=transitions(495,all,n=>masks[n],(mask,m)=>{
    const q=moves[m]; let result=0;
    for(let i=0;i<12;i++) result|=((mask>>q.ep[i])&1)<<i;
    return maskRank[result];
  });
  function permutationTable(size:number,offset:number,corner:boolean){
    const count=size===8?40320:24;
    return transitions(count,phase2,n=>unrank(n,size),(v,m)=>{
      const p=corner?moves[m].cp:moves[m].ep;
      return rank(v.map((_,i)=>v[p[i+offset]-offset]));
    });
  }
  const c=permutationTable(8,0,true), e=permutationTable(8,0,false), z=permutationTable(4,8,false);
  return {t,f,s,c,e,z,ts:distances(t,s,18),fs:distances(f,s,18),tf:distances(t,f,18),
    cz:distances(c,z,10),ez:distances(e,z,10)};
}
