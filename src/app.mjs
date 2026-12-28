import {compute,betti} from "./persistence.mjs";
import {example} from "./examples.mjs";
const $=id=>document.getElementById(id),NS="http://www.w3.org/2000/svg";
let points=example("Ring"),intervals=[],radius=0.58,max=3,dim=1,selected=null;
const xy=p=>[330+p[0]*95,220-p[1]*95];
function svg(tag,attrs={},text){
  const e=document.createElementNS(NS,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
  if(text!==undefined)e.textContent=text;return e;
}
function drawPlot(){
  const root=$("plot");root.replaceChildren();
  for(let x=-3;x<=3;x++){const a=xy([x,-2.2]),b=xy([x,2.2]);root.append(svg("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],class:"grid"}));}
  for(let y=-2;y<=2;y++){const a=xy([-3.4,y]),b=xy([3.4,y]);root.append(svg("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],class:"grid"}));}
  const edges=[];
  for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++)
    if(Math.hypot(points[i][0]-points[j][0],points[i][1]-points[j][1])<=radius)edges.push([i,j]);
  const adjacent=Array.from({length:points.length},()=>new Set());
  for(const [i,j] of edges)adjacent[i].add(j);
  if($("faces").checked)for(const [i,j] of edges)for(const k of adjacent[j])if(adjacent[i].has(k)){
    root.append(svg("polygon",{points:[i,j,k].map(v=>xy(points[v]).join(",")).join(" "),class:"face"}));
  }
  function line(i,j,cls){const a=xy(points[i]),b=xy(points[j]);root.append(svg("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],class:cls}));}
  for(const [i,j] of edges)line(i,j,"edge-line");
  if(selected&&selected.dim===1&&selected.birth<=radius&&radius<selected.death)
    for(const [i,j] of selected.cycle)line(i,j,"cycle-line");
  points.forEach((p,i)=>{const [x,y]=xy(p);root.append(svg("circle",{cx:x,cy:y,r:5.5,class:"vertex"}));});
}
function format(n){return Number.isFinite(n)?n.toFixed(3):"∞";}
function bars(){
  const root=$("barcode");root.replaceChildren();
  const visible=intervals.filter(i=>i.dim===dim&&i.death>i.birth);
  if(!visible.length){const p=document.createElement("p");p.className="muted";p.textContent="No positive-length intervals in this dimension.";root.append(p);}
  const cursor=100*radius/max;
  for(const item of visible){
    const row=document.createElement("button");row.className="bar-row"+(selected?.id===item.id?" chosen":"");
    row.setAttribute("aria-label","Interval "+format(item.birth)+" to "+format(item.death));
    const bar=document.createElement("span");bar.className="interval";
    bar.style.left=(100*item.birth/max)+"%";bar.style.width=(100*((Number.isFinite(item.death)?item.death:max)-item.birth)/max)+"%";
    if(!Number.isFinite(item.death))bar.classList.add("infinite");
    const marker=document.createElement("span");marker.className="cursor";marker.style.left=cursor+"%";
    row.append(bar,marker);row.onclick=()=>{
      selected=item;
      if(!(item.birth<=radius&&radius<item.death)){
        radius=Number.isFinite(item.death)?(item.birth+item.death)/2:item.birth;
        $("radius").value=radius;
      }
      render();
    };root.append(row);
  }
  $("interval-detail").textContent=selected?
    "Selected interval ["+format(selected.birth)+", "+format(selected.death)+") · "+(dim===1?"Cycle shown while alive.":"Connected component."):
    "Select a bar to inspect its interval"+(dim===1?" and representative cycle.":".");
}
function render(){
  $("radius-value").textContent=format(radius);$("max-label").textContent=format(max);
  const [b0,b1]=betti(intervals,radius);
  $("npoints").textContent=points.length;$("b0").textContent=b0;$("b1").textContent=b1;
  $("h0").classList.toggle("active",dim===0);$("h1").classList.toggle("active",dim===1);
  drawPlot();bars();
}
function rebuild(){
  intervals=compute(points);selected=null;
  max=Math.max(0.1,...intervals.map(i=>Number.isFinite(i.death)?i.death:i.birth))*1.05;
  radius=Math.min(radius,max);$("radius").max=max;$("radius").step="any";$("radius").value=radius;render();
}
$("example").onchange=()=>{
  if($("example").value==="Custom")return;
  points=example($("example").value);radius=$("example").value==="Square"?2.2:0.58;rebuild();
};
$("radius").oninput=()=>{radius=Number($("radius").value);render();};
$("faces").onchange=drawPlot;
$("h0").onclick=()=>{dim=0;selected=null;render();};
$("h1").onclick=()=>{dim=1;selected=null;render();};
function custom(){ $("example").value="Custom";rebuild(); }
$("plot").onclick=e=>{
  if(points.length>=40)return;
  const svgRoot=$("plot"),pt=svgRoot.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
  const p=pt.matrixTransform(svgRoot.getScreenCTM().inverse());
  if(p.x<7||p.x>653||p.y<7||p.y>433)return;
  points.push([(p.x-330)/95,(220-p.y)/95]);custom();
};
$("undo").onclick=()=>{if(points.length){points.pop();custom();}};
$("clear").onclick=()=>{points=[];custom();};
rebuild();
