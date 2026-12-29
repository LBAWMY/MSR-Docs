"use strict";
// A functional breakout, with both ends in pin-number order. This is not a
// mating-face drawing. Only the four Ethernet conductors are modeled.
function cableExplorer(host){
 const links=[
  ['EK1100 → P3','EK1100 · Lower RJ45','Denali · P3',[1,2,3,6],'Novanta RJ45 reference','The reference maps the RJ45 shield to P3-8 (GND_ETH/PE). It gives no RJ45 data connection to P3 pins 1–3. Verify the actual cable and shield termination.'],
  ['P4 → A J4','Denali · P4','Board A · J4',[4,5,6,7],'W06 · Proposed data pairs','Denali P4 pins 1–3 carry STO signals. Board A J4 pins 1–3 are ENABLE, GND and ENABLE. Do not join them by pin number. P4-8 is GND_ETH/PE and J4-8 is EGND_IN. Verify shielding separately.'],
  ['A J5 → B J4','Board A · J5','Board B · J4',[4,5,6,7],'W07 · Proposed data pairs','The PCB identifies ENABLE on 1 and 3, GND on 2 and separate EGND_OUT and EGND_IN nets on 8. Their cable connections are unspecified. Board B J5 ends the chain.']
 ]
 const names=['TX+','TX−','RX+','RX−'],colors=['#195ea8','#0098bb','#b25314','#833fb7']
 const boards=MSR_BOARDS.TMCT0120
 function nets(ref){
  const index=boards.components.findIndex(c=>c[0]===ref)
  return Array.from({length:8},(_,i)=>shortNet(boards.pads.find(p=>p[8]===index&&Number(p[9])===i+1)[10]))
 }
 const j4=nets('J4'),j5=nets('J5')
 const den=['STO A','STO return','STO B',...names,'PE / shield']
 const rj=['TX+','TX−','RX+','—','—','RX−','—','—']
 const root=document.createElement('section')
 root.className='ether-explorer'
 root.innerHTML=`<h2>Trace EtherCAT pins in 3D</h2>
 <p>Select a cable, then a signal to highlight its two endpoints. Select the same signal again to show all four.</p>
 <div class="wire-tabs">${links.map(([s])=>`<button>${s}</button>`).join('')}</div>
 <div class="ether-panel"><div class="ether-heading"></div><div class="ether-status"></div>
 <div class="uart-stage"><canvas tabindex="0" aria-label="3D pin comparison. Drag or use arrow keys to rotate."></canvas><svg aria-hidden="true"></svg></div>
 <div class="ether-tools"><span>Drag to rotate</span><button>Reset view</button></div>
 <div class="ether-lines"></div></div>
 <div class="ether-note" aria-live="polite"></div>
 <p>Pin-number view only. Both ends run from 1 to 8 for comparison. Check the mating orientation separately. Colors identify paths, not insulation colors.</p>
 <p>${denaliManual('connectors-guide','Novanta connector guide')} · ${a('electronics/slider','Denali sockets')} · ${a('electronics/3','TMCT0120 pads')} · ${dl(file('electronics/wiring/harness-schedule.csv'),'Harness schedule','link')}</p>`
 host.append(root)
 const $c=s=>root.querySelector(s),canvas=$c('canvas'),svg=$c('svg'),tabs=[...root.querySelectorAll('.wire-tabs button')]
 let index=0,focus=-1,renderer,observer,frame,drag,yaw,pitch,scale,aspect
 const ends=[-1,1],pos=i=>(4.5-i)*.19
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
 // Build solid connector housings and swept wires in the viewer's normalized coordinates.
 function mesh(){
  const vertices=[],paint=[]
  function tri(a,b,c,col){vertices.push(...a,...b,...c);paint.push(...col,...col,...col)}
  function quad(a,b,c,e,col){tri(a,b,c,col);tri(a,c,e,col)}
  function box(x,y,z,w,h,t,col){
   const p=Array.from({length:8},(_,i)=>[x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?t:-t)/2])
   for(const [a,b,c,e] of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])quad(p[a],p[b],p[c],p[e],col)
  }
  for(const side of ends){
   const x=side*aspect
   box(x,0,-.09,.24,1.59,.2,[79,99,109])
   box(x+side*.092,0,.01,.052,1.58,.08,[175,187,192])
   box(x,0,.015,.167,1.54,.05,[206,214,216])
   for(let i=1;i<=8;i++){
    box(x,pos(i),.05,.131,.141,.035,[35,47,55])
    box(x,pos(i),.082,.078,.083,.05,[240,180,67])
   }
  }
  links[index][3].forEach((pin,k)=>{
   const col=focus===-1||k===focus?rgb(colors[k]):[175,184,187]
   const radius=focus===k?.033:.023
   let prev
   for(let j=0;j<=48;j++){
    const t=j/48,u=t*t*(3-2*t),x=aspect*(2*t-1)
    const y=pos(pin)*(1-u)+pos(k+4)*u
    const z=.11+Math.sin(t*Math.PI)*(.18+.12*(k%2))
    const ring=Array.from({length:14},(_,i)=>[x,y+radius*Math.cos(i*Math.PI/7),z+radius*Math.sin(i*Math.PI/7)])
    if(prev)ring.forEach((a,i)=>quad(prev[i],prev[(i+1)%14],ring[(i+1)%14],a,col))
    prev=ring
   }
  })
  const pts=Int16Array.from(vertices,n=>Math.round(n*30000)),tints=Uint8Array.from(paint)
  if(!renderer)renderer=gpu(canvas,pts,tints)||software(canvas,pts,tints)
  else renderer.replace(pts,tints)
 }
 function draw(){
  if(!root.isConnected)return
  const W=canvas.clientWidth,H=canvas.clientHeight,d=Math.min(devicePixelRatio,1.8)
  if(!W||!H)return
  const w=Math.round(W*d),h=Math.round(H*d)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  scale=Math.min(H*.55,(W-142)*.78)
  scale=Math.max(64,scale)
  const next=Math.max(.28,Math.min(.84,(W/2-(W<460?88:120))/scale))
  if(next!==aspect){aspect=next;mesh()}
  const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),s=Math.sin(pitch)
  const m=[a,b*s,-b*c,0,c,s,b,-a*s,a*c]
  // Fit the rotated housing corners as well as the contact centers.
  scale=Math.min(scale,H*.486/(.795*c+Math.abs(b*s)*(aspect+.12)+Math.abs(a*s)*.19))
  renderer.draw(m,scale*d*65534/30000,w,h)
  let html=''
  for(const side of ends){
   const signals=side<0?[rj,den,j5][index]:index===0?den:j4
   for(let i=1;i<=8;i++){
    const k=side<0?links[index][3].indexOf(i):i>=4&&i<=7?i-4:-1
    const color=k<0?'#53616b':focus<0||focus===k?colors[k]:'#6d757b'
    const x=aspect*side,y=pos(i),z=.11
    const u=W/2+scale*(a*x+b*z),v=H/2-scale*(b*s*x+c*y-a*s*z)
    const space=Math.min(100,Math.max(61,W*.21)),tx=side<0?space:W-space,ty=H/2-H*.118*(4.5-i)
    const label=i+' '+signals[i-1]
    html+=`<path d="M${u} ${v} L${tx} ${ty}" stroke="${color}" stroke-width="1.6"/><circle cx="${u}" cy="${v}" r="3" fill="${color}" stroke="white"/><text x="${tx+side*4}" y="${ty+4}" style="text-anchor:${side<0?'end':'start'};fill:${color};font-size:${Math.min(13,(space-6)/(label.length*.63))}px">${label}</text>`
   }
  }
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`)
  svg.innerHTML=html
 }
 function redraw(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
 function reset(){yaw=-.12;pitch=.17;redraw()}
 function turn(y,p){yaw=Math.max(-.7,Math.min(.7,y));pitch=Math.max(-.72,Math.min(.72,p));redraw()}
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onpointermove=e=>{if(drag)turn(drag[2]+(e.clientX-drag[0])*.008,drag[3]+(e.clientY-drag[1])*.008)}
 canvas.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();turn(yaw+(e.key==='ArrowLeft'?-.1:e.key==='ArrowRight'?.1:0),pitch+(e.key==='ArrowUp'?-.1:e.key==='ArrowDown'?.1:0))
 }
 $c('.ether-tools button').onclick=reset
 function open(i){
  index=i;focus=-1;aspect=null
  const [,from,to,pins,status,note]=links[i]
  tabs.forEach((t,k)=>t.setAttribute('aria-pressed',i===k))
  $c('.ether-heading').innerHTML=`<strong>${from}</strong><strong>${to}</strong>`
  $c('.ether-status').textContent=status
  $c('.ether-note').innerHTML=`<p class="note"><strong>${status}.</strong> ${i?'The harness identifies the ports only. Matching net names suggest these pairs. Verify both PHY configurations and check continuity on the isolated cable before use. ':''}${note}</p>`
  $c('.ether-lines').innerHTML=names.map((n,k)=>`<button aria-pressed="false" style="--wire:${colors[k]}">${n} · ${pins[k]} ↔ ${k+4}</button>`).join('')
  const buttons=[...root.querySelectorAll('.ether-lines button')]
  buttons.forEach((btn,k)=>btn.onclick=()=>{
   focus=focus===k?-1:k
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===focus))
   aspect=null;redraw()
  })
  reset()
 }
 tabs.forEach((t,i)=>t.onclick=()=>open(i))
 observer=new ResizeObserver(()=>{if(root.isConnected)redraw();else{observer.disconnect();renderer?.dispose()}})
 observer.observe(canvas)
 open(0)
}

// Project the same model-space endpoints as the assembly, including through housings.
function chainOverlay(view,canvas,orient,redraw,name){
 const power=name==='powerChain',stop=name==='stopChain',bus=name==='chain'
 const stage=document.createElement('div'),tools=document.createElement('div')
 stage.className='uart-stage chain-stage'
 tools.className='chain-controls'
 const signals=stop?['STO A','STO return','STO B','ENABLE']:power?['+24 V','GND']:['TX+','TX−','RX+','RX−'],inks=stop?['#bf3037','#475665','#085db3','#803dac']:power?['#c72828','#243c59']:['#195ea8','#0098bb','#b25314','#833fb7']
 const labels=power?['Supply','XT30U-M','XT30U-M','P1','XT30U-M','A · J1','A · J6','B · J1']:['Lower RJ45','P3','P4','A · J4','A · J5','B · J4']
 const views=stop?['All devices','Denali · P3 / P4','Driver A · J4 / J5','Driver B · J4 / J5']:power?['All devices','W01 · Supply','W02 · P1','W03 · A J1','W04 · A J6 → B J1']:['All devices','C6920 → EK1100','RJ45 → P3','P4 → A J4','A J5 → B J4']
 const frames=stop?[[0,0,0,170],[36,17,6,33],[-37,-20,1,54],[41,-20,1,54]]:power?[[0,0,0,170],[-39,19,5,48],[-5,9,4,94],[-44,-8,3,56],[0,-18,1,82]]:[[0,0,0,180],[26,31,-10,86],[-24,27,-6,72],[-53,1,3,65],[-24,-20,0,64]]
 if(power)tools.classList.add('power-controls')
 tools.innerHTML='<div class="wire-tabs">'+views.map(t=>'<button>'+t+'</button>').join('')+'</div><div class="ether-lines">'+signals.map((t,i)=>'<button style="--wire:'+inks[i]+'">'+t+'</button>').join('')+'</div><div class="chain-read" aria-live="polite"></div>'
 canvas.before(tools,stage)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 stage.append(canvas,svg)
 const tabs=[...tools.firstChild.children],buttons=[...tools.children[1].children]
 let cable=-1,signal=-1
 function update(){
  tabs.forEach((t,i)=>t.setAttribute('aria-pressed',i===cable+1))
  buttons.forEach((t,i)=>t.setAttribute('aria-pressed',i===signal))
  const inlet=bus&&cable===0
  for(const b of buttons)b.disabled=inlet
  tools.children[1].hidden=inlet
  tools.children[1].style.display=inlet?'none':''
  const n=signal+4
  if(stop)tools.lastChild.textContent=signal<0?'Dashed lines mark functions under review. The safety circuit is unspecified.':signal===3?'Each board has one ENABLE net on J4 and J5, pins 1 and 3. No safety function is established.':signals[signal]+' · P3-'+(signal+1)+' and P4-'+(signal+1)+' are linked inside the Denali.'
  else if(power)tools.lastChild.textContent=signal<0?'Select +24 V or GND to trace the supply and return.':signals[signal]+' · P1-'+(signal+1)+' · A J1-'+(signal+1)+' · A J6-'+(signal+1)+' → B J1-'+(signal+1)
  else if(inlet)tools.lastChild.textContent='The EtherCAT adapter feeds the upper EK1100 socket. Confirm the assigned C6920 port in TwinCAT.'
  else tools.lastChild.textContent=signal<0?'Select a signal to trace the three downstream links.': 'RJ45 '+[1,2,3,6][signal]+' → P3-'+n+'   ·   P4-'+n+' → A J4-'+n+'   ·   A J5-'+n+' → B J4-'+n
  redraw()
 }
 tabs.forEach((t,i)=>t.onclick=()=>{const prev=signal;orient(0,0);signal=stop&&i>0?-1:prev;cable=i-1;update()})
 buttons.forEach((t,i)=>t.onclick=()=>{if(stop&&cable>=0&&((cable===0)===(i===3)))orient(0,0)
  signal=signal===i?-1:i;update()})
 function clear(){cable=signal=-1;update()}
 function project(m,size,w,h,d,zoom){
  const W=w/d,H=h/d,ends=stop?window.stopChainEnds:power?window.powerChainEnds:window.chainEnds
  const [cx,cy,cz,span]=frames[cable+1]
  const scale=cable<0?Math.min(size*400/65534,Math.min(W,H)*zoom/span):Math.min(W,H)*zoom/span
  const X=(x,y,z)=>scale*(x*m[0]+y*m[3]+z*m[6]),Y=(x,y,z)=>-scale*(x*m[1]+y*m[4]+z*m[7])
  const dx=-X(cx,cy,cz),dy=-Y(cx,cy,cz)
  const xy=p=>[W/2+dx+X(...p),H/2+dy+Y(...p)]
  let paths='',dots='',tags=''
  function tag(p,t,ox,oy,bg){
   const [x,y]=xy(p),font=W<445?10:12,bw=t.length*font*.59+14
   const u=Math.max(bw/2+2,Math.min(W-bw/2-2,x+ox)),v=Math.max(13,Math.min(H-13,y+oy))
   if(x<0||x>W||y<0||y>H)return
   tags+='<g><path stroke="'+bg+'" stroke-width="1.5" d="M'+x+' '+y+'L'+u+' '+v+'"/><rect x="'+(u-bw/2)+'" y="'+(v-10)+'" width="'+bw+'" height="20" rx="5" fill="'+bg+'"/><text x="'+u+'" y="'+(v+4)+'" style="font-size:'+font+'px">'+t+'</text></g>'
  }
  if(stop){
   svg.innerHTML=stopReview(ends,cable,signal,inks,xy,tag,scale,W)+tags
   return [scale*d*65534/400,dx*d,dy*d]
  }
  if(cable<0){
   for(const [x,y,t] of power?[[-39,70,'24 V DC'],[39,63,'Denali'],[-39,-71,'Driver A'],[39,-71,'Driver B']]:[[-49,49,'Denali'],[0,60,'EK1100'],[-49,-54,'Driver A'],[1,-54,'Driver B']])tag([x,y,0],t,0,y>0?-12:12,'#253947')
  }
  if(bus && cable<=0){
   const a=ends[6][0],b=ends[7][0]
   const path='M'+xy(a)+' C'+xy([35,20,14])+' '+xy([b[0],b[1],20])+' '+xy(b)
   paths+='<path d="'+path+'" fill="none" stroke="white" stroke-width="5"/><path d="'+path+'" fill="none" stroke="#117561" stroke-width="3"/>'
   for(const p of [a,b]){
    const [x,y]=xy(p)
    dots+='<circle cx="'+x+'" cy="'+y+'" r="4" fill="#117561" stroke="white"/>'
   }
   if(cable<0)tag([53,71,0],'C6920',0,-12,'#253947')
   else{
    tag(a,'C6920 · Adapter',-12,-51,'#14574c')
    tag(b,'EK1100 · Upper RJ45',20,-51,'#14574c')
   }
  }
  if(power&&cable<0)tag(ends[8][0],'B · J6 · End',19,31,'#58636c')
  for(let j=0;j<views.length-(bus?2:1);j++){
   if(cable>=0&&j+(bus?1:0)!==cable)continue
   for(const i of signals.map((_,i)=>i).sort((a,b)=>Number(a===signal)-Number(b===signal))){
    const a=ends[2*j][i],b=ends[2*j+1][i],color=inks[i],active=i===signal
    const up=j===0? -3+3*i : -3-3*i
    const bend=1.55*(i-1.5)**2
    let c=j===1?[a[0]+bend,4,14]:[a[0],up,a[2]+4]
    let e=j===1?[b[0]+bend,-7,6]:[b[0],up,b[2]+4]
    if(bus&&j===0)c=[a[0],a[1]-3,20]
    if(power){
     const y=j===1?-4-4*i:-10-4*i
     c=[a[0],j===0?22:j===2?-8:y,a[2]+5]
     e=[b[0],j===0?15:j===2?-4:y,b[2]+5]
    }
    const path='M'+xy(a)+' C'+xy(c)+' '+xy(e)+' '+xy(b)
    const width=active?3.6:power?Math.min(3.4,scale*1.08):Math.min(2.65,scale*.68)
    const opacity=signal<0||active?1:.15
    paths+='<g opacity="'+opacity+'" fill="none"><path d="'+path+'" stroke="white" stroke-width="'+(width+1.3)+'"/><path d="'+path+'" stroke="'+color+'" stroke-width="'+width+'"/></g>'
    for(const p of [a,b]){
     const [x,y]=xy(p)
     dots+='<circle cx="'+x+'" cy="'+y+'" r="'+(active?4.3:Math.min(3.6,scale*(power?.84:.41)))+'" stroke="white" stroke-width=".8" fill="'+color+'" opacity="'+opacity+'"/>'
    }
   }
   for(const k of [2*j,2*j+1]){
    if(power){
     if(cable<0&&(k===2||k===4))continue
     const [ox,oy]=[[0,-27],[-32,-21],[-25,-24],[21,-26],[-25,-24],[-15,30],[15,30],[-20,30]][k]
     const suffix=signal<0?'':k===0?' '+signals[signal]:k===3||k>=5?'-'+(signal+1):''
     tag(ends[k][signal<0?0:signal],labels[k]+suffix,ox,oy,signal<0?'#14574c':inks[signal])
     continue
    }
    const [ox,oy]=[[W<500&&cable<0?16:45,30],[35,-23],[-30,-22],[-24,28],[18,28],[26,28]][k]
    const num=k===0?[1,2,3,6][signal]:signal+4
    tag(ends[k][signal<0?1:signal],labels[k]+(signal<0?'':'-'+num),ox,oy,signal<0?'#14574c':inks[signal])
   }
  }
  svg.innerHTML=paths+dots+tags
  return [scale*d*65534/400,dx*d,dy*d]
 }
 return {clear,project,locate(){}}
}

// W08 gives no switch terminal assignments. Leave a visible break between the
// request and the device references. Close-ups only identify local contacts.
function stopReview(ends,device,signal,inks,xy,tag,scale,W){
 const overview=device<0
 const refs=['P4','P3','A · J4','A · J5','B · J4','B · J5']
 const neutral='#263b4a'
 let lines='',points=''
 function trace(a,b,c,d,color){
  const path='M'+xy(a)+' C'+xy(b)+' '+xy(c)+' '+xy(d)
  lines+='<path d="'+path+'" fill="none" stroke="white" stroke-width="3.6" opacity=".8"/><path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="2.5" stroke-dasharray="6 4"/>'
 }
 if(overview){
  for(const [x,y,t] of [[-39,68,'E-stop'],[39,63,'Denali'],[-39,-71,'Driver A'],[39,-71,'Driver B']])tag([x,y,0],t,0,y>0?-12:12,neutral)
  trace([-39,26,0],[-39,21,0],[-33,19,0],[-33,15,0],neutral)
  tag([-32,9,0],W<430?'Gap':'Circuit missing',0,0,'#8f3916')
 }
 ends.forEach((pins,k)=>{
  if(!overview&&Math.floor(k/2)!==device)return
  const sto=k<2,match=signal<0||sto&&signal<3||!sto&&signal===3
  if(!match)return
  const chosen=sto&&signal>=0?signal:0
  if(overview){
   const suffix=sto?(signal<0?'':'-'+(signal+1)):(signal===3&&scale>2.7?' 1/3':'')
   tag(pins[chosen],refs[k]+suffix,sto?(k?14:-14):k%2?16:-16,sto?-25:28,neutral)
  }
  pins.forEach((p,i)=>{
   const channel=sto?i:3,color=inks[channel],active=signal<0||channel===signal
   const [x,y]=xy(p),num=sto?i+1:1+i*2
   if(overview&&active){
    if(sto){
     const level=8-3*i-(k?9:0)
     trace([-13,level,2],[0,level,6],[p[0],level-6,22],p,color)
    }else{
     // A single review line per board, fanning out to its shared ENABLE pads.
     const left=k<4,hub=left?[-37,-8,5]:[41,-12,5]
     if(k%2===0&&i===0){
      if(left)trace([-37,1,2],[-37,-2,3],[-37,-4,4],hub,color)
      else trace([-27,1,2],[-18,-14,3],[20,-12,4],hub,color)
     }
     const offset=i?-1:1
     trace(hub,[hub[0]+(k%2?6:-6),hub[1],5],[p[0]+offset,-13,5],p,color)
    }
   }
   if(!overview&&active){
    const dx=sto?(i-1)*Math.min(38,W*.073):(i?-22:22)
    tag(p,refs[k].split(' · ').pop()+'-'+num,dx,sto&&i===1?44:-44,color)
   }
   points+='<circle cx="'+x+'" cy="'+y+'" r="'+(overview?Math.min(3.8,scale*.78):5)+'" fill="'+color+'" opacity="'+(active?1:.22)+'" stroke="white" stroke-width="1"/>'
  })
 })
 return lines+points
}
