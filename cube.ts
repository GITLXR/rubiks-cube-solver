export const faces = 'URFDLB';
// Positions use the cyclic sticker order of each cubie. The first sticker
// defines orientation zero, including for edges in the equatorial slice.
const corners = ['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'];
const edges = ['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];
const cornerSlots = [[8,9,20],[6,18,38],[0,36,47],[2,45,11],
  [29,26,15],[27,44,24],[33,53,42],[35,17,51]];
const edgeSlots = [[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],
  [30,43],[34,52],[23,12],[21,41],[50,39],[48,14]];
export const identity = (n:number) => Array.from({length:n},(_,i)=>i);
export class Cube {
  cp = identity(8);
  co = Array(8).fill(0) as number[];
  ep = identity(12);
  eo = Array(12).fill(0) as number[];
}
// The right operand maps each destination back to its source.
export function compose(a:Cube,b:Cube) {
  const c = new Cube();
  for (let i=0;i<8;i++) {
    c.cp[i]=a.cp[b.cp[i]];
    c.co[i]=(a.co[b.cp[i]]+b.co[i])%3;
  }
  for (let i=0;i<12;i++) {
    c.ep[i]=a.ep[b.ep[i]];
    c.eo[i]=a.eo[b.ep[i]]^b.eo[i];
  }
  return c;
}
export function inverse(a:Cube) {
  const c=new Cube();
  for(let i=0;i<8;i++){ c.cp[a.cp[i]]=i; c.co[a.cp[i]]=(3-a.co[i])%3; }
  for(let i=0;i<12;i++){ c.ep[a.ep[i]]=i; c.eo[a.ep[i]]=a.eo[i]; }
  return c;
}
const cornerCycles=[[0,1,2,3],[0,3,7,4],[0,4,5,1],[4,7,6,5],[1,5,6,2],[2,6,7,3]];
const edgeCycles=[[0,1,2,3],[0,11,4,8],[1,8,5,9],[4,7,6,5],[2,9,6,10],[3,10,7,11]];
export const moves:Cube[]=[];
for(let f=0;f<6;f++){
  const q=new Cube();
  for(let i=0;i<4;i++){
    const j=(i+1)%4, c=cornerCycles[f], e=edgeCycles[f];
    q.cp[c[j]]=c[i]; q.ep[e[j]]=e[i];
    if(f%3!==0) q.co[c[j]]=((j%2===0)===(f===1) ? 2 : 1);
    if(f===2||f===5) q.eo[e[j]]=1;
  }
  const half=compose(q,q);
  moves.push(q,half,compose(half,q));
}
export function parseFacelets(input:string) {
  const s=input.trim();
  if(s.length!==54 || [...faces].some((f,i)=>s[9*i+4]!==f)) throw Error('Invalid facelets or centers');
  function decode(names:string[],slots:number[][]) {
    const perm:number[]=[], ori:number[]=[];
    for(const row of slots){
      const colors=row.map(i=>s[i]).join('');
      const id=names.findIndex(n=>(n+n).includes(colors));
      if(id<0||perm.includes(id)) throw Error('Invalid or duplicate cubie');
      perm.push(id); ori.push(colors.indexOf(names[id][0]));
    }
    return [perm,ori];
  }
  const c=new Cube();
  [c.cp,c.co]=decode(corners,cornerSlots);
  [c.ep,c.eo]=decode(edges,edgeSlots);
  const parity=(p:number[])=>p.reduce((a,x,i)=>a+p.slice(i+1).filter(y=>y<x).length,0)%2;
  if(c.co.reduce((a,b)=>a+b)%3 || c.eo.reduce((a,b)=>a+b)%2 || parity(c.cp)!==parity(c.ep)) throw Error('Unreachable cube');
  return c;
}
export function formatMoves(seq:number[]) {
  return seq.map(m=>faces[Math.floor(m/3)]+['','2',"'"][m%3]).join(' ');
}

// Rotate the frame around the URF/DBL body diagonal. Relabel both the
// destination stickers and the piece stickers so solved stays solved.
export function rotate(cube:Cube){
  const result=new Cube();
  const relabel=(s:string)=>[...s].map(ch=>faces[(faces.indexOf(ch)%3+1)%3+3*Math.floor(faces.indexOf(ch)/3)]).join('');
  function rotatePieces(names:string[],perm:number[],ori:number[],newPerm:number[],newOri:number[]){
    const rotated=names.map(relabel);
    const index=rotated.map(s=>names.findIndex(n=>(n+n).includes(s)));
    const offset=rotated.map((s,i)=>names[index[i]].indexOf(s[0]));
    const width=names[0].length;
    for(let i=0;i<names.length;i++){
      newPerm[index[i]]=index[perm[i]];
      newOri[index[i]]=(width+ori[i]+offset[i]-offset[perm[i]])%width;
    }
  }
  rotatePieces(corners,cube.cp,cube.co,result.cp,result.co);
  rotatePieces(edges,cube.ep,cube.eo,result.ep,result.eo);
  return result;
}
