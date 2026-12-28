export function example(name) {
  if(name==="Square") return [[-1,-1],[1,-1],[1,1],[-1,1]];
  if(name==="Two rings") return [-1.2,1.2].flatMap((cx,j)=>Array.from({length:12},(_,i)=>{
    const a=2*Math.PI*i/12, r=0.78+0.055*Math.sin(i*2.7+j);
    return [cx+r*Math.cos(a),r*Math.sin(a)];
  }));
  if(name==="Cluster") return Array.from({length:24},(_,i)=>{
    const a=i*2.399963229728653,r=0.85*Math.sqrt((i+0.5)/24);
    return [r*Math.cos(a),r*Math.sin(a)];
  });
  return Array.from({length:24},(_,i)=>{
    const a=2*Math.PI*i/24,r=1+0.045*Math.sin(5*a)+0.025*Math.cos(9*a);
    return [r*Math.cos(a),r*Math.sin(a)];
  });
}
