"use strict";
function inspectBoard(figure,name){
 const {components,edge,pads,lines,arcs,vias}=MSR_BOARDS[name]
 const box=document.createElement('section')
 box.className='pcb'
 box.innerHTML=`<div class="pcbbar"><div class="switch"><button>Top</button><button>Bottom</button></div>
 <select aria-label="Locate component"><option value="-1">Find component…</option></select>
 <div class="switch"><button aria-label="Zoom out">−</button><button>Fit</button><button aria-label="Zoom in">+</button></div></div>
 <canvas aria-label="${name} board layout. Choose a component above to inspect pad nets."></canvas>
 <div class="pcbinfo" aria-live="polite"></div>
 <details><summary>About this view and opening the PCB file</summary>
 <p>KiCad generated the 3D preview from the Altium project. Colors are illustrative. Confirm fitted parts against the BOM before assembly.</p>${name==='TMCT0120'?'<p>KiCad reported a small contour intersection on the bottom side during export. The two TMCM-1690 modules are visual reconstructions based on the <a href="https://www.analog.com/media/en/technical-documentation/data-sheets/tmcm1690-coe-hardware-manual.pdf" target="_blank" rel="noopener noreferrer">Analog Devices hardware manual</a>. Each has 54 contacts aligned to the carrier footprint. Package positions and colors are approximate. The EEPROMs use simplified outlines. Both P1 headers are illustrative and unquoted. Use the original design for clearance and fabrication checks.</p>':''}<p>The 2D layout reads the board outline, outer tracks, pads, vias and silkscreen lines from the Altium design. The bottom view flips left to right. 2D colors and pad shapes are illustrative. Copper pours, inner layers, mask openings, text and component bodies are omitted.</p>
 <p>${dl(file(name+'.zip'),'Download '+name+' ZIP','file')} Extract the project and open the .PcbDoc in Altium Designer or import it in KiCad PCB Editor. Check layer assignments against the original before relying on an import.</p></details>`
 const details=box.querySelector("details")
 figure.replaceWith(box,details)
 mountAssembly(box,name)
 const canvas=box.querySelector('canvas'), g=canvas.getContext('2d'), select=box.querySelector('select')
 const [topBtn,bottomBtn,minus,fit,plus]=box.querySelectorAll('.pcbbar button'), info=box.querySelector('.pcbinfo')
 const xs=edge.map(p=>p[0]),ys=edge.map(p=>p[1])
 const left=Math.min(...xs),right=Math.max(...xs),low=Math.min(...ys),high=Math.max(...ys)
 const midX=(left+right)/2,midY=(low+high)/2
 let side=1,zoom=1,x=midX,y=midY,scale=1,drag=null
 const visible=p=>p[0]===side||p[0]===74
 const ref=i=>components[i]?.[0]||'Free pad'
 const sort=(a,b)=>a.localeCompare(b,'en',{numeric:true})
 components.map(([id],i)=>[id,i]).sort(([a],[b])=>sort(a,b)).forEach(([id,i])=>select.add(new Option(id,i)))
 function circle(a,b,d,color){
  g.beginPath()
  g.arc(a,b,d/2,0,Math.PI*2)
  g.fillStyle=color
  g.fill()
 }
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=devicePixelRatio||1
  if(!w||!h)return
  canvas.width=w*d
  canvas.height=h*d
  scale=zoom*Math.min((w-32)/(right-left),(h-32)/(high-low))
  const sx=side===1?scale:-scale
  g.setTransform(d*sx,0,0,-d*scale,d*(w/2-x*sx),d*(h/2+y*scale))
  g.beginPath()
  edge.forEach(([a,b])=>g.lineTo(a,b))
  g.closePath()
  g.fillStyle='#105844'
  g.fill()
  g.strokeStyle='#093d30'
  g.lineWidth=1/scale
  g.stroke()
  // KIT3032S internal cutout from the four KiCad Edge.Cuts arcs.
  if(name==='KIT3032S')circle(midX-2.345/.0254,midY-2.345/.0254,1.8/.0254,'#f4f6f4')
  g.lineCap='round'
  for(const layer of [side,side===1?33:34]){
   g.strokeStyle=layer===side?'#268568':'#f3f5d9'
   for(const [l,a,b,u,v,t] of lines){
    if(l!==layer)continue
    g.lineWidth=t
    g.beginPath()
    g.moveTo(a,b)
    g.lineTo(u,v)
    g.stroke()
   }
   for(const [l,a,b,r,s,e,t] of arcs){
    if(l!==layer)continue
    g.beginPath()
    g.arc(a,b,r,s*Math.PI/180,e*Math.PI/180)
    g.lineWidth=t
    g.stroke()
   }
  }
  for(const [a,b,dia,hole] of vias){
   circle(a,b,dia,'#57937a')
   circle(a,b,hole,'#052f26')
  }
  for(const p of pads.filter(visible)){
   const [,a,b,pw,ph,hole,shape,angle,i]=p
   const [u,v,form]=side===32&&p[11]&&p[12] ? [p[11],p[12],p[13]]:[pw,ph,shape]
   g.save()
   g.translate(a,b)
   g.rotate(angle*Math.PI/180)
   g.beginPath()
   if(form===3){
    for(let j=0;j<8;j++){
     const theta=(j+.5)*Math.PI/4
     g.lineTo(u*.5412*Math.cos(theta),v*.5412*Math.sin(theta))
    }
    g.closePath()
   }else g.roundRect(-u/2,-v/2,u,v,form===1?Math.min(u,v)/2:0)
   g.fillStyle=i===+select.value?'#ff812c':'#f5cd79'
   g.fill()
   if(hole)circle(0,0,hole,'#edf1ed')
   g.restore()
  }
  const index=+select.value
  if(index>=0){
   const [a,b]=center(index)
   g.setTransform(d,0,0,d,0,0)
   g.strokeStyle='#fff'
   g.lineWidth=2
   g.beginPath()
   g.arc(w/2+(a-x)*sx,h/2-(b-y)*scale,12,0,Math.PI*2)
   g.stroke()
  }
 }
 function center(i){
  const pins=pads.filter(p=>p[8]===i&&visible(p))
  if(!pins.length)return components[i].slice(2)
  return [1,2].map(k=>pins.reduce((s,p)=>s+p[k],0)/pins.length)
 }
 function update(i=-1){
  select.value=i
  const part=components[i]
  if(part)side=part[1]
  topBtn.setAttribute('aria-pressed',side===1)
  bottomBtn.setAttribute('aria-pressed',side===32)
  zoom=part?3:1
  ;[x,y]=part?center(i):[midX,midY]
  const pins=pads.filter(p=>p[8]===i).sort((a,b)=>sort(a[9],b[9]))
  info.textContent=part?ref(i)+' · '+(pins.map(p=>p[9]+' → '+p[10]).join('   ·   ')||'No pads assigned to this record'):
   (side===1?'Top':'Bottom (mirrored)')+' · '+pads.filter(visible).length+' pads · Drag to pan. Select a pad to inspect its net.'
  draw()
 }
 topBtn.onclick=()=>{side=1;update()}
 bottomBtn.onclick=()=>{side=32;update()}
 fit.onclick=()=>update()
 plus.onclick=()=>{zoom=Math.min(24,zoom*1.5);draw()}
 minus.onclick=()=>{zoom=Math.max(1,zoom/1.5);if(zoom===1){x=midX;y=midY}draw()}
 select.onchange=()=>update(+select.value)
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  drag=[e.clientX,e.clientY,x,y]
 }
 canvas.onpointermove=e=>{
  if(!drag)return
  x=drag[2]-(e.clientX-drag[0])/(side===1?scale:-scale)
  y=drag[3]+(e.clientY-drag[1])/scale
  draw()
 }
 canvas.onlostpointercapture=()=>drag=null
 canvas.onpointerup=e=>{
  if(!drag||Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>4)return
  const a=x+(e.offsetX-canvas.clientWidth/2)/(side===1?scale:-scale)
  const b=y-(e.offsetY-canvas.clientHeight/2)/scale
  const hit=pads.filter(visible).reverse().find(p=>{
   const t=p[7]*Math.PI/180,c=Math.cos(t),s=Math.sin(t),u=a-p[1],v=b-p[2]
   return Math.abs(u*c+v*s)<p[3]/2&&Math.abs(v*c-u*s)<p[4]/2
  })
  if(hit)info.textContent=ref(hit[8])+' · Pad '+hit[9]+' → '+hit[10]
 }
 const observer=new ResizeObserver(()=>box.isConnected?draw():observer.disconnect())
 observer.observe(canvas)
 update()
}

window.pcbaMeshes=Object.create(null)
function mountAssembly(box,name,routeNote){
 const layout=document.createElement('div')
 layout.append(...box.childNodes)
 const modes=document.createElement('div')
 modes.className='pcbmode switch'
 modes.innerHTML='<button>3D assembly</button><button>2D layout</button>'
 const [three,two]=modes.children
 const view=document.createElement('div')
 view.innerHTML=`<canvas tabindex="0" aria-label="${name} assembly. Drag or use arrow keys to rotate."></canvas>
 <div class="pcbbar"><span>Drag to rotate</span><div class="switch"><button>Top</button><button>Bottom</button><button>Reset</button></div>
 <div class="switch"><button aria-label="Zoom out">−</button><button aria-label="Zoom in">+</button></div></div>
 <div class="pcbinfo" role="status">Loading assembly…</div>`
 const commercial=name==='DEN-XCR-E'
 if(!commercial&&!routeNote){
  const dimensions=[0,1].map(j=>{
   const axis=MSR_BOARDS[name].edge.map(p=>p[j])
   return Number(((Math.max(...axis)-Math.min(...axis))*.0254).toFixed(2))
  })
  box.insertAdjacentHTML('beforeend','<div class="outline-size"><strong>PCB outline · '+dimensions.join(' × ')+' mm</strong>'+dl(file(boardFiles.find(f=>f.includes('/'+name+'/'))),'Excel BOM','link')+'</div>')
 }
 if(commercial||routeNote)box.append(view)
 else box.append(modes,layout,view)
 const canvas=view.querySelector('canvas'),status=view.querySelector('.pcbinfo')
 const [front,back,reset,minus,plus]=view.querySelectorAll('button')
 let renderer,observer,frame,yaw,pitch,zoom,drag,span
 const markers=routeNote&&routeLabels[name]
 if(markers){
  const holder=document.createElement('div')
  holder.className='route-stage'
  canvas.before(holder)
  holder.append(canvas)
  const toggle=document.createElement('button')
  toggle.textContent='Hide labels'
  toggle.onclick=()=>{
   const off=holder.classList.toggle('no-labels')
   toggle.textContent=off?'Show labels':'Hide labels'
  }
  view.querySelector('.pcbbar .switch:last-child').prepend(toggle)
  for(const [text] of markers){
   const badge=document.createElement('span')
   badge.textContent=text
   holder.append(badge)
  }
  if(name==='channel-link'){
   front.textContent='Motor · J2'
   back.textContent='Encoder · J3'
   front.onclick=()=>orient(-Math.PI/2,0)
   back.onclick=()=>orient(-Math.PI/2,Math.PI)
  }else if(name==='bus-link'||name==='limits-link'){
   front.textContent='Front'
   back.textContent='Reverse'
  }
 }
 const isChain=['chain','powerChain','stopChain','sliderChain','limitChain','sensorChain','indicatorChain','driverChain','pedalChain','lightChain','stationChain'].includes(name)
 if(isChain){
  front.hidden=true
  back.hidden=true
  reset.textContent='Reset view'
 }
 const buildOverlay={stationChain:combinedStationOverlay,lightChain:lightOverlay,pedalChain:pedalOverlay,driverChain:driverOverlay,limitChain:limitOverlay,sliderChain:sliderOverlay,sensorChain:switchOverlay,indicatorChain:indicatorOverlay}[name]
 const overlay=buildOverlay?buildOverlay(view,canvas,orient,redraw):
  isChain?chainOverlay(view,canvas,orient,redraw,name):
  commercial?driveOverlay(view,canvas,orient,redraw):
  ['KIT3032S','TMCT0120','ALED00110'].includes(name)?connectorOverlay(view,canvas,name,orient):null
 function render(){
  if(!renderer||view.hidden||!box.isConnected)return
  const d=Math.min(devicePixelRatio,1.8)
  const w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d)
  if(!w||!h)return
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),s=Math.sin(pitch)
  const m=[a,b*c,b*s,-b,a*c,a*s,0,-s,c]
  const extent=k=>span.reduce((sum,v,i)=>sum+v*Math.abs(m[3*i+k]),0)/32767
  const size=zoom*Math.min(1.88*w/extent(0),1.86*h/extent(1))
  const [scale,dx,dy]=overlay?overlay.project(m,size,w,h,d,zoom):[size,0,0]
  renderer.draw(m,scale,w,h,dx,dy)
  if(markers)markers.forEach(([label,x,y,z],i)=>{
   const badge=canvas.parentElement.children[i+1]
   if(label.startsWith('J2')&&m[8]<0){
    label=label.replace('J2','J3')
    z=-z
   }
   badge.textContent=label
   badge.style.left=(w/2+scale*(m[0]*x+m[3]*y+m[6]*z))/d+'px'
   badge.style.top=(h/2-scale*(m[1]*x+m[4]*y+m[7]*z))/d+'px'
  })
 }
 function redraw(){cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}
 function orient(y,p){overlay?.clear();yaw=y;pitch=p;zoom=1;redraw()}
 function mode(assembly){
  view.hidden=!assembly
  layout.hidden=assembly
  three.setAttribute('aria-pressed',assembly)
  two.setAttribute('aria-pressed',!assembly)
  redraw()
 }
 three.onclick=()=>mode(true)
 two.onclick=()=>mode(false)
 if(commercial){front.textContent="P1–P4 end";back.textContent="P5–P6 end";front.onclick=()=>overlay.select("P1–P4");back.onclick=()=>overlay.select("P5–P6")}
 if(!commercial&&name!=="channel-link")front.onclick=()=>orient(0,0)
 if(!commercial&&name!=="channel-link")back.onclick=()=>orient(Math.PI,Math.PI)
 reset.onclick=()=>isChain?orient(0,0):name==='KIT3032S'?orient(0,.33):routeNote?orient(name==="channel-link"?-1.36:0,.32):commercial?orient(-.24,.55):orient(-.37,.67)
 plus.onclick=()=>{zoom=Math.min(6,zoom*1.28);redraw()}
 minus.onclick=()=>{zoom=Math.max(.45,zoom/1.28);redraw()}
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onpointermove=e=>{
  if(!drag)return
  yaw=drag[2]+(e.clientX-drag[0])*.009
  pitch=drag[3]+(e.clientY-drag[1])*.009
  redraw()
 }
 canvas.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key))return
  e.preventDefault()
  yaw+=e.key==='ArrowRight'?.15:e.key==='ArrowLeft'?-.15:0
  pitch+=e.key==='ArrowDown'?.15:e.key==='ArrowUp'?-.15:0
  redraw()
 }
 if(commercial)box.choosePort=(ref,pin)=>overlay.select(ref,pin)
 mode(true)
 reset.onclick()
 async function load(){
  if(!window.pcbaMeshes[name])await new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='assemblies/'+name+'.js'+(['chain','driverChain','sliderChain','sensorChain','indicatorChain','limitChain'].includes(name)?'?v=physical1':['pedalChain','stationChain','lightChain'].includes(name)?'?v=ekstep':'')
   script.onload=resolve;script.onerror=reject
   document.head.append(script)
  })
  const bytes=Uint8Array.from(atob(window.pcbaMeshes[name]),ch=>ch.charCodeAt(0))
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  const data=await new Response(stream).arrayBuffer()
  if(!box.isConnected)return
  const count=data.byteLength/21,pts=new Int16Array(data,0,count*9)
  const colors=new Uint8Array(data,count*18),rgb=new Uint8Array(pts.length)
  const lo=[32767,32767,32767],hi=[-32767,-32767,-32767]
  for(let i=0;i<pts.length;i++){
   const j=i%3
   lo[j]=Math.min(lo[j],pts[i]);hi[j]=Math.max(hi[j],pts[i])
   rgb[i]=colors[Math.floor(i/9)*3+j]
  }
  span=hi.map((v,j)=>v-lo[j])
  overlay?.locate(pts,colors)
  renderer=gpu(canvas,pts,rgb)||software(canvas,pts,rgb)
  status.textContent=routeNote|| (commercial?'MSR-COM-010 · Commercial drive · Preview from the supplied STEP model':name==='TMCT0120'?'239 imported models · 2 reconstructed TMCM-1690 modules · 2 simplified EEPROMs · 2 optional headers':
   (name==='ALED00110'?'11':'4')+' component models imported from the PCB design.')
  observer=new ResizeObserver(()=>{
   if(!box.isConnected){observer.disconnect();renderer.dispose()}
   else redraw()
  })
  observer.observe(canvas)
  redraw()
 }
 load().catch(()=>{status.textContent=routeNote?'3D unavailable. See the harness schedule below.':commercial?'3D unavailable. Open the drive STEP file from the slider drive guide.':'3D unavailable in this browser. Select 2D layout to inspect pads and nets.'})
}

// Read the six gold header tips from the same quantized mesh used by both renderers.
// assemblies.py places P1 on each side, with pad 1 at the outer edge.
function connectorOverlay(view,canvas,name,orient){
 const led=name==='ALED00110',sensor=name==='KIT3032S'
 const stage=document.createElement('div'),controls=document.createElement('div')
 stage.className='uart-stage'
 controls.className='pcbbar uart-controls'
 controls.innerHTML=sensor?'<strong>Board pads</strong><div class="switch"><button>Board</button><button>Signals</button><button>Power</button></div>':led?'<strong>RGB connections</strong><div class="switch"><button>Both</button><button>P1</button><button>J1</button></div>':'<strong>3.3 V UART · P1</strong><div class="switch"><button>Both</button><button>U1</button><button>U2</button></div>'
 canvas.before(controls,stage)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('aria-hidden','true')
 stage.append(canvas,svg)
 const legend=document.createElement('div')
 legend.className='uart-legend'
 legend.setAttribute('aria-live','polite')
 stage.after(legend)
 const buttons=[...controls.querySelectorAll('button')]
 const ports=!sensor&&!led?tmctPorts(controls,svg,legend,orient):null
 let pins=[],selected=null
 function clear(){
  ports?.clear()
  selected=null
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===0))
 }
 buttons.forEach((b,i)=>b.onclick=()=>{
  if(sensor)orient(i===2?Math.PI:0,i===2?Math.PI:i===1?0:.33)
  else if(led&&i)orient(i===1?-Math.PI/2:Math.PI/2,Math.PI/2)
  else orient(0,i?.25:.36)
  selected=i?i-1:null
  buttons.forEach(t=>t.setAttribute('aria-pressed',t===b))
 })
 if(sensor)return sensorOverlay(svg,controls,legend,clear,()=>selected)
 if(led)return ledOverlay(svg,controls,legend,clear,()=>selected)
 function locate(pts,colors){
  const xs=new Set(),ys=new Set(),zs=new Set()
  for(let i=0;i<colors.length;i+=3){
   if(colors[i]!==238||colors[i+1]!==190||colors[i+2]!==96)continue
   for(let j=3*i;j<3*i+9;j+=3){xs.add(pts[j]);ys.add(pts[j+1]);zs.add(pts[j+2])}
  }
  if(xs.size!==12||ys.size!==2||zs.size!==2){
   controls.hidden=true
   legend.textContent='UART locations unavailable. Check the P1 nets in 2D layout.'
   return
  }
  const x=[...xs].sort((a,b)=>a-b)
  pins=Array.from({length:6},(_,i)=>[(x[2*i]+x[2*i+1])/2,(Math.min(...ys)+Math.max(...ys))/2,Math.max(...zs)])
 }
 function project(m,size,w,h,d,zoom){
  if(ports.active)return ports.paint(m,size,w,h,d,zoom)
  if(!pins.length)return [size,0,0]
  const focus=selected!==null
  const scale=size*(focus?6:1)/65534
  const points=pins.map(([x,y,z])=>[scale*(m[0]*x+m[3]*y+m[6]*z),-scale*(m[1]*x+m[4]*y+m[7]*z)])
  const [cx,cy]=focus?points[1+3*selected]:[0,0]
  const W=w/d,H=h/d
  let markup=''
  const label=(x,y,t,color,width)=>`<rect x="${x-width/2}" y="${y-12}" width="${width}" height="24" rx="6" fill="${color}"/><text x="${x}" y="${y+4}">${t}</text>`
  const leader=(x,y,u,v,col)=>`<path d="M${u} ${v} L${x} ${y}" stroke="white" stroke-width="4"/><path d="M${u} ${v} L${x} ${y}" stroke="${col}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4" fill="${col}" stroke="white" stroke-width="1.5"/>`
  if(m[8]>.22){
   for(let i=0;i<2;i++){
    if(focus&&selected!==i)continue
    const group=points.slice(i*3,i*3+3).map(([x,y])=>[W/2+(x-cx)/d,H/2+(y-cy)/d])
    const [x,y]=group[1]
    if(x<0||x>W||y<0||y>H)continue
    if(!focus){
     const u=Math.max(36,Math.min(W-36,x)),v=y>H*.67?y-50:y+50
     markup+=leader(x,y,u,v,'#185949')+label(u,v,'U'+(i+1)+' · P1','#185949',66)
    }else{
     const order=group[0][0]<=group[2][0]?1:-1
     group.forEach(([u,v],j)=>{
      const pin=i?2-j:j,color=['#35404c','#006b60','#8b400c'][pin]
      const tx=W/2+order*(j-1)*Math.min(W*.31,132),ty=H*.21
      markup+=leader(u,v,tx,ty,color)+label(tx,ty,['1 GND','2 RX','3 TX'][pin],color,64)
     })
    }
   }
  }
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`)
  svg.innerHTML=markup
  if(!focus)ports.paint(m,size,w,h,d,zoom)
  const message=!focus&&m[8]<-.45?'Underside · J3 encoder feedback and J4/J5 EtherCAT. Choose a connector to inspect its pad numbers.':!markup?'Select U1 or U2 to return to the header side.':focus?
    'U'+(selected+1)+' · Board pins → USB adapter: 1 GND → GND, 2 RX → TX, 3 TX → RX. Leave VCC disconnected.':
    'Select U1 or U2 to see the board pins. The two optional P1 headers face opposite directions.'
  if(legend.textContent!==message)legend.textContent=message
  return [scale*65534,-cx,-cy]
 }
 return {locate,project,clear}
}

// Connector ends in the quantized ALED00110 mesh. Pin 1 is at +Y on P1
// and -Y on J1, per the PCB pad nets. Fail closed if the mesh changes.
function ledOverlay(svg,controls,legend,clear,selection){
 const groups=[
  {ref:'P1',face:-26021,signals:['RLED','GLED','BLED','GND','+24 V'],colors:['#a22e35','#146346','#2055a0','#364651','#884608'],
   text:'P1 · Denali P2 OUT1 → 1 RLED (W18) · OUT2 → 2 GLED (W19) · 24 V supply → 5 (W20). The drawing omits the blue command on 3 and the return wire on 4.'},
  {ref:'J1',face:25685,signals:['+24 V','Blue','Green','Red'],colors:['#884608','#2055a0','#146346','#a22e35'],
   text:'J1 → RGB strip (W21) · 1 +24 V · 2 Blue · 3 Green · 4 Red. Confirm the strip’s polarity and contact order before making the cable.'}
 ]
 function locate(pts){
  for(const g of groups){
   const n=g.signals.length
   const tips=Array.from({length:n},()=>[])
   for(let i=0;i<pts.length;i+=3){
    if(pts[i]!==g.face)continue
    const y=pts[i+1],z=pts[i+2]
    const j=Math.round((n-1)/2+Math.sign(g.face)*(y+166.5)/3276.5)
    if(tips[j])tips[j].push([y,z])
   }
   if(tips.some(t=>t.length<4)){
    controls.hidden=true
    legend.textContent='Check P1 and J1 in the 2D layout. The contact geometry has changed.'
    return
   }
   g.pins=tips.map(t=>[g.face,...[0,1].map(k=>{
    const a=t.map(p=>p[k])
    return (Math.min(...a)+Math.max(...a))/2
   })])
  }
 }
 function project(m,size,w,h,d,zoom){
  if(controls.hidden)return [size,0,0]
  const selected=selection(),g=groups[selected],W=w/d,H=h/d
  const pitch=g?Math.min(W/(g.pins.length+1),H/4,100)*zoom:0
  const scale=g?pitch*d/3276.5:size/65534
  const projectPoint=([x,y,z])=>[scale*(x*m[0]+y*m[3]+z*m[6]),-scale*(x*m[1]+y*m[4]+z*m[7])]
  const middle=group=>group.pins.reduce(([a,b],p)=>{
   const [x,y]=projectPoint(p)
   return [a+x/group.pins.length,b+y/group.pins.length]
  },[0,0])
  const [cx,cy]=g?middle(g):[0,0]
  let markup=''
  function draw(x,y,u,v,t,color,width){
   if(x<0||x>W||y<0||y>H)return
   const line='M'+x+' '+y+' L'+u+' '+v
   markup+=`<path d="${line}" stroke="white" stroke-width="4"/><path d="${line}" stroke="${color}" stroke-width="2"/>
    <circle cx="${x}" cy="${y}" r="5" stroke="white" stroke-width="2" fill="${color}"/>
    <rect x="${u-width/2}" y="${v-13}" width="${width}" height="26" rx="6" fill="${color}"/>
    <text x="${u}" y="${v+4}">${t}</text>`
  }
  if(!g){
   groups.forEach(group=>{
    const [a,b]=middle(group),x=W/2+a/d,y=H/2+b/d
    draw(x,y,Math.max(59,Math.min(W-59,x)),y>H/2?y-65:y+65,group.ref==='P1'?'P1 · Inputs':'J1 · RGB strip','#185949',112)
   })
  }else if(Math.sign(g.face)*m[2]>.88){
   const n=g.pins.length,step=Math.min(120,(W-76)/(n-1))
   g.pins.forEach((pin,j)=>{
    const [x,y]=projectPoint(pin)
    const u=W/2+((n-1)/2-j)*step
    const v=H*(j%2&&step<75?.79:.21)
    draw(W/2+(x-cx)/d,H/2+(y-cy)/d,u,v,(j+1)+' '+g.signals[j],g.colors[j],70)
   })
  }
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`)
  svg.innerHTML=markup
  const text=!g?'Select P1 for Denali commands and power, or J1 for the RGB strip. Each close-up faces the board socket.':
    markup?g.text:'Select '+g.ref+' again to face the socket and restore pin labels.'
  if(legend.textContent!==text)legend.textContent=text
  return [scale*65534,-cx,-cy]
 }
 return {locate,project,clear}
}

// Free pads on opposite PCB faces. Read their centers from the exposed
// copper in the mesh, and their numbering from the board layout.
function sensorOverlay(svg,controls,legend,clear,selection){
 const faces=[[],[]]
 function locate(pts,colors){
  const free=MSR_BOARDS.KIT3032S.pads.filter(p=>p[8]===65535)
  for(const side of [0,1]){
   const pads=free.filter(p=>p[0]===(side?32:1)).sort((a,b)=>a[1]-b[1])
   const copper=[]
   for(let i=0;i<colors.length;i+=3){
    if(colors[i]!==233||colors[i+1]!==183||colors[i+2]!==86)continue
    for(let j=i*3;j<i*3+9;j+=3){
     const x=pts[j],y=pts[j+1],z=pts[j+2]
     if(y< -12000 && (side?z< -15000:z> -15000))copper.push([x,y,z])
    }
   }
   const bounds=k=>[...new Set(copper.map(p=>p[k]))].sort((a,b)=>a-b)
   const xs=bounds(0),ys=bounds(1),zs=bounds(2)
   if(!pads.length||xs.length!==2*pads.length||ys.length!==2||zs.length!==2){
    controls.hidden=true
    legend.textContent='Pad geometry changed. Check the free pads in 2D layout.'
    return
   }
   faces[side]=pads.map((p,i)=>({
    point:[(xs[2*i]+xs[2*i+1])/2,(ys[0]+ys[1])/2,zs[1-side]],
    label:p[9]+' '+({Intput:'Input','+5':'+5 V'}[p[10]]||p[10]),
    color:({1:'#47545d',2:'#155fa6',3:'#47545d',4:'#303944',5:'#915206'})[p[9]]
   }))
  }
 }
 function project(m,size,w,h,d,zoom){
  if(controls.hidden)return [size,0,0]
  const W=w/d,H=h/d,side=m[8]<0?1:0,focus=selection()!==null
  const pads=faces[side],n=pads.length
  const scale=focus?zoom*Math.min(w/(n*13000),h/24500):size/65534
  const points=pads.map(({point:[x,y,z]})=>[scale*(m[0]*x+m[3]*y+m[6]*z),-scale*(m[1]*x+m[4]*y+m[7]*z)])
  const dx=focus?-points.reduce((t,p)=>t+p[0],0)/n:0
  const dy=focus?-points.reduce((t,p)=>t+p[1],0)/n:0
  let markup=''
  if(Math.abs(m[8])>.28){
   const horizontal=Math.abs(m[0])>=Math.abs(m[1])
   const order=points.map((_,i)=>i).sort((i,j)=>horizontal?points[i][0]-points[j][0]:points[i][1]-points[j][1])
   const midX=W/2+(dx+(points[0][0]+points[n-1][0])/2)/d
   const midY=H/2+(dy+(points[0][1]+points[n-1][1])/2)/d
   order.forEach((i,j)=>{
    const {label,color}=pads[i],x=W/2+(dx+points[i][0])/d,y=H/2+(dy+points[i][1])/d
    if(x<0||x>W||y<0||y>H)return
    const f=j-(n-1)/2
    const u=horizontal?W/2+f*Math.min((W-86)/(n-1),145):midX>W/2?46:W-46
    const v=horizontal?(focus?H*.17:midY>H*.62?H*.95:H*.09):H/2+f*Math.min(76,H*.28)
    const path='M'+x+' '+y+' L'+u+' '+v
    markup+=`<path d="${path}" stroke="white" stroke-width="4"/><path d="${path}" stroke="${color}" stroke-width="2"/>
     <circle cx="${x}" cy="${y}" r="4" stroke="white" stroke-width="1.5" fill="${color}"/>
     <rect x="${u-40}" y="${v-13}" width="80" height="26" rx="6" fill="${color}"/><text x="${u}" y="${v+4}">${label}</text>`
   })
  }
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`)
  svg.innerHTML=markup
  const text=!markup?'Choose Signals or Power to center the pads.':side?
   'Underside · W16 identifies the 5 V feed on pad 5. Pad 4 is GND. The supply source and return route are unspecified.':
   'Top · W17 starts at pad 2 (Output1). The drawing leaves pad 1 (Input) and pad 3 (Output2) unconnected to the harness.'
  if(legend.textContent!==text)legend.textContent=text
  return [scale*65534,dx,dy]
 }
 return {locate,project,clear}
}
