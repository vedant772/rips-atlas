/** Vietoris–Rips persistence in dimensions 0 and 1 over F₂. */
export function compute(points) {
  if (!Array.isArray(points) || points.length > 40 ||
      points.some(p => !Array.isArray(p) || p.length !== 2 || p.some(x => !Number.isFinite(x)))) {
    throw new Error("Expected at most 40 finite 2D points");
  }
  const n = points.length, distances = Array.from({length:n}, () => Array(n).fill(0));
  for (let i=0;i<n;i++) for (let j=i+1;j<n;j++)
    distances[i][j] = distances[j][i] = Math.hypot(points[i][0]-points[j][0], points[i][1]-points[j][1]);
  const simplices = [];
  const add = (vertices, value) => simplices.push({vertices, value, dim:vertices.length-1});
  for(let i=0;i<n;i++) add([i],0);
  for(let i=0;i<n;i++) for(let j=i+1;j<n;j++) add([i,j],distances[i][j]);
  for(let i=0;i<n;i++) for(let j=i+1;j<n;j++) for(let k=j+1;k<n;k++)
    add([i,j,k],Math.max(distances[i][j],distances[i][k],distances[j][k]));
  // Faces precede cofaces at equal filtration values. Lexicographic ties are deterministic.
  simplices.sort((a,b) => a.value-b.value || a.dim-b.dim ||
    a.vertices.reduce((v,x,i)=>v || x-b.vertices[i],0));
  const index = new Map(simplices.map((s,i)=>[s.vertices.join(","),i]));
  const pivots = new Map(), births = new Map(), intervals = [];
  function xor(a,b) { for(const x of b) { if(a.has(x)) a.delete(x); else a.add(x); } }
  const low = set => { let m=-1; for(const x of set) if(x>m)m=x; return m; };
  for(let j=0;j<simplices.length;j++) {
    const s=simplices[j], boundary=new Set(), chain=new Set([j]);
    if(s.dim>0) for(let k=0;k<s.vertices.length;k++)
      boundary.add(index.get(s.vertices.filter((_,i)=>i!==k).join(",")));
    while(boundary.size) {
      const pivot=low(boundary), previous=pivots.get(pivot);
      if(!previous) break;
      xor(boundary,previous.boundary);
      if(s.dim===1) xor(chain,previous.chain);
    }
    if(!boundary.size) {
      if(s.dim<=1) births.set(j, {simplex:s, cycle:s.dim===1 ?
        [...chain].map(i=>simplices[i].vertices) : []});
    } else {
      const pivot=low(boundary);
      pivots.set(pivot,{boundary,chain});
      const birth=births.get(pivot);
      if(birth) {
        intervals.push({dim:birth.simplex.dim,birth:birth.simplex.value,death:s.value,
          cycle:birth.cycle,id:pivot});
        births.delete(pivot);
      }
    }
  }
  for(const [id,b] of births) intervals.push({dim:b.simplex.dim,birth:b.simplex.value,death:Infinity,cycle:b.cycle,id});
  return intervals.sort((a,b)=>a.dim-b.dim || a.birth-b.birth || b.death-a.death || a.id-b.id);
}
export function betti(intervals, radius) {
  return [0,1].map(dim=>intervals.filter(i=>i.dim===dim && i.birth<=radius && radius<i.death).length);
}
