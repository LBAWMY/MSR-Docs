"use strict";
// Novanta DEN-XCR connector guide, facing the drive with the PCB above P1/P2.
// Coordinates in the local STEP preview are schematic centers, not metrology.
const etherPins=String.raw`\STO_A STO_RETURN \STO_B TX_D+ TX_D- RX_D+ RX_D- GND_ETH/PE`
const drivePorts={
 P1:['Supply',-1,-8820,360,2632,1,'+V_BUS GND_P','W02 · XT30U-M supply branch. Verify polarity, protection and the fitted drive rating.'],
 P2:['I/O',-1,6200,-3100,1316,2,String.raw`+5V_I/O GND_D IN1 AN2- IN2 AN2+ OUT1 BRAKE_CURRENT_MONITOR OUT2 AN1- AN_OUT AN1+ \BOOT NC GND_D GND_D CAN_L CAN_L CAN_H CAN_H`,'W12–13 · Limits on IN1 and IN2. W18–19 · OUT1 and OUT2 to ALED00110. W17 has no confirmed input.'],
 P3:['EtherCAT in',-1,7610,6010,1316,1,etherPins,'Port 0 · From the EK1100 lower RJ45. Pins 1–3 carry safety signals. W08 does not document a complete stop circuit.'],
 P4:['EtherCAT out',-1,-7610,6010,1316,1,etherPins,'Port 1 · W06 to TMCT0120 A J4. Safety signals are shared with P3. Do not equate the board ENABLE signals with validated STO.'],
 P5:['Feedback',1,-1550,-3100,1316,2,'GND_D MOTOR_TEMP_RET ENC_Z- MOTOR_TEMP_IN ENC_Z+ GND_D ENC_B- HALL_3 ENC_B+ HALL_2 ENC_A- HALL_1 ENC_A+ NC NC NC +5V_FB +5V_FB +5V_FB +5V_FB ABS1_CLK- ABS2_CLK- ABS1_CLK+ ABS2_CLK+ ABS1_DATA- ABS2_DATA- ABS1_DATA+ ABS2_DATA+ GND_D GND_D','W10 · ENX 32 incremental feedback. W11 · SGUI020 absolute feedback. Confirm protocol and ABS channel. Pin 2 is reserved for the temperature sensor return.'],
 P6:['Motor',1,-6050,5070,2632,1,'PH_C PH_B PH_A PE','W09 · ECXFL32L slider motor. Verify the actual motor leads against the phase map. Pin 4 is protective earth.']
}
function portTag(x,y,label,width=82){
 return `<rect x="${x-width/2}" y="${y-12}" width="${width}" height="24" rx="5" fill="#153d37"/><text x="${x}" y="${y+4}">${label}</text>`
}
function driveOverlay(view,canvas,orient,redraw){
 const controls=document.createElement('div'),stage=document.createElement('div'),panel=document.createElement('div')
 controls.className='port-tabs'
 stage.className='uart-stage drive-stage'
 panel.className='port-info'
 canvas.before(controls,stage)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 stage.append(canvas,svg)
 view.append(panel)
 const keys=Object.keys(drivePorts)
 controls.innerHTML=['3D','P1–P4','P5–P6',...keys].map((k,i)=>`<button title="${i<3?'Drive overview':drivePorts[k][0]}">${k}</button>`).join('')
 let active=null,pin=1,bank=-1
 function update(){
  const ref=active|| (!bank?'3D':bank===-1?'P1–P4':'P5–P6')
  for(const b of controls.children)b.setAttribute('aria-pressed',b.textContent===ref)
  const guide=denaliManual('connectors-guide','Novanta pin drawings')
  if(!active){
   panel.innerHTML=`<strong>${!bank?'DEN-XCR-E':bank===-1?'Supply and network end':'Motor and feedback end'}</strong> · Choose a connector above to inspect its pins. ${guide}`
   return
  }
  const [title,,,,,,signals,note]=drivePorts[active]
  panel.innerHTML=`<strong>${active} · ${title}</strong> · Select a signal to highlight its position.<div class="signal-list">${signals.split(' ').map((s,i)=>`<button data-pin="${i+1}"><b>${i+1}</b> ${s}</button>`).join('')}</div><div>${note}</div><small>Drive socket view. Pin marks are schematic because the STEP model simplifies the contacts. Verify the revision and mating view against ${guide}.</small>`
  highlight()
 }
 function highlight(){
  for(const b of panel.querySelectorAll('button'))b.setAttribute('aria-pressed',+b.dataset.pin===pin)
  redraw()
 }
 function select(key,number=1){
  const port=drivePorts[key]
  const side=port?port[1]:key==='P5–P6'?1:key==='3D'?0:-1
  if(side)orient(-side*Math.PI/2,-Math.PI/2)
  else orient(-.24,.55)
  bank=side
  active=port?key:null
  pin=number
  update()
 }
 controls.onclick=e=>{const b=e.target.closest('button');if(b)select(b.textContent)}
 panel.onclick=e=>{const b=e.target.closest('button');if(b)select(active,+b.dataset.pin)}
 svg.onclick=e=>{
  const b=e.target.closest('[data-ref]')
  if(b)select(b.dataset.ref,+b.dataset.pin||1)
 }
 function clear(){active=null;bank=0;pin=1;update()}
 function project(m,size,w,h,d,zoom){
  const W=w/d,H=h/d,port=drivePorts[active]
  const projectXYZ=(x,y,z)=>[x*m[0]+y*m[3]+z*m[6],-x*m[1]-y*m[4]-z*m[7]]
  const center=p=>projectXYZ(p[1]*32000,p[1]*p[2],p[3])
  const [cx,cy]=port?center(port):[0,0]
  const columns=port?port[6].split(' ').length/port[5]:0
  const scale=!bank?size*.76/65534:zoom*Math.min(w/(port?Math.max(11000,(columns+2)*port[4]):43000),h/(port?13500:25500))
  const xy=([x,y])=>[W/2+(x-cx)*scale/d,H/2+(y-cy)*scale/d]
  let html=''
  for(const [ref,p] of Object.entries(drivePorts)){
   if(!bank){
    const [x,y]=xy(center(p))
    const isLeft=p[1]<0
    const lineIndex=({P4:0,P1:1,P3:2,P2:3,P5:0,P6:1})[ref]
    const u=isLeft?W*.14:W*.86,v=H*(isLeft?.14+lineIndex*.24:.31+lineIndex*.38)
    const targetX=isLeft?Math.max(W*.24,x):Math.min(W*.76,x)
    html+=`<g data-ref="${ref}"><path d="M${x} ${y} L${targetX} ${v} L${u} ${v}" fill="none" stroke="#19735d" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4" fill="#ffda00" stroke="#153d37"/>${portTag(u,v,W<485?ref:ref+' · '+p[0],W<485?48:120)}</g>`
    continue
   }
   if((port&&ref!==active)||m[2]*p[1]<.78)continue
   const [x,y]=xy(center(p))
   if(!port){
    const width=Math.min(124,W*.34)
    const u=Math.max(width/2+2,Math.min(W-width/2-2,x)),v=y<H/2?22:H-22
    html+=`<g data-ref="${ref}"><path d="M${x} ${y} L${u} ${v}" stroke="#19735d" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5" fill="#ffda00" stroke="#153d37"/>${portTag(u,v,W<360?ref:ref+' · '+p[0],width)}</g>`
    continue
   }
   const [,titleSide,horizontal,z,pitch,rows,names]=p
   if(m[2]*titleSide<.985)continue
   const signals=names.split(' ')
   const radius=Math.min(14,pitch*scale/d*.44)
   signals.forEach((s,i)=>{
    const offset=(Math.floor(i/rows)-(columns-1)/2)*pitch
    const [u,v]=xy(projectXYZ(titleSide*32000,titleSide*(horizontal+offset),z+(rows===1?0:i%2?1645:-1645)))
    const hit=i+1===pin
    html+=`<g data-ref="${ref}" data-pin="${i+1}"><title>${ref}-${i+1} · ${s}</title><circle cx="${u}" cy="${v}" r="${radius}" stroke="white" fill="${hit?'#ffda00':'#153d37'}"/><text x="${u}" y="${v+radius*.34}" style="font-size:${Math.min(13,radius*1.02)}px;fill:${hit?'#18231e':'white'}">${i+1}</text></g>`
   })
   html+=portTag(W/2,24,pin?ref+'-'+pin+' · '+signals[pin-1]:'P2 · W17 contact unresolved',Math.min(W-10,252))
  }
  if(!html)html=portTag(W/2,24,'Select a port for pin labels',196)
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`)
  svg.innerHTML=html
  return [scale*65534,-cx*scale,-cy*scale]
 }
 return {project,clear,locate(){},select}
}

// Register the Altium board coordinates to the two UART center pads on the
// same PCB mesh. Labels identify PCB pads, including the retaining pads.
function tmctPorts(controls,svg,legend,orient){
 const {components,pads}=MSR_BOARDS.TMCT0120
 const select=document.createElement('select')
 select.setAttribute('aria-label','Locate TMCT0120 connector')
 const refs=['J1','J2/U1','J2/U2','J3/U1','J3/U2','J4','J5','J6']
 const titles=['Supply','Motor U1','Motor U2','Encoder U1','Encoder U2','EtherCAT in','EtherCAT out','Supply out']
 select.add(new Option('J1–J6 connectors…',''))
 controls.append(select)
 const map=refs.map((ref,i)=>{
  select.add(new Option(ref+' · '+titles[i],ref))
  const index=components.findIndex(c=>c[0]===ref),side=components[index][1]===1?1:-1
  const points=pads.filter(p=>p[8]===index).map(p=>({
   x:-24454.5+25.608*(p[1]-3032.6772),y:-21266+25.608*(p[2]-2374.055),
   num:String(p[9]),net:p[10]
  })).sort((a,b)=>a.num.localeCompare(b.num,'en',{numeric:true}))
  const mean=k=>points.reduce((sum,p)=>sum+p[k],0)/points.length
  return {ref,side,points,x:mean('x'),y:mean('y'),title:titles[i]}
 })
 let current=null
 const info=document.createElement('div')
 info.className='port-info';info.hidden=true;legend.after(info)
 function clear(){current=null;select.value='';info.hidden=true}
 select.onchange=()=>{
  const item=map.find(p=>p.ref===select.value)
  orient(item?.side===-1?Math.PI:0,item?.side===-1?Math.PI:0)
  if(!item)return
  current=item;select.value=item.ref
  controls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',false))
  info.hidden=false
  info.innerHTML=`<strong>${item.ref} · ${item.title}</strong><div class="pad-list">${item.points.map(p=>`<span><b>${esc(p.num)}</b> ${esc(p.net)}</span>`).join('')}</div><small>Board pad numbers. Check the mating view before building a cable. Mechanical pads are included for layout review.</small>`
 }
 function paint(m,size,w,h,d,zoom){
  const W=w/d,H=h/d,face=m[8]>0?1:-1
  const s=current?zoom*Math.min(w/14600,h/11500):size/65534
  const xy=({x,y})=>[s*(m[0]*x+m[3]*y),-s*(m[1]*x+m[4]*y+m[7]*face*820)]
  const [cx,cy]=current?xy(current):[0,0]
  let html=''
  if(Math.abs(m[8])>.45)for(const item of map){
   if(item.side!==face||current&&item!==current)continue
   const [x,y]=xy(item)
   if(!current){
    const u=W/2+x/d,v=H/2+y/d
    const tx=Math.max(32,Math.min(W-32,u)),ty=v<H/2?v+45:v-45
    html+=`<path d="M${u} ${v} L${tx} ${ty}" stroke="#ffda00" stroke-width="2"/><circle cx="${u}" cy="${v}" r="4" fill="#ffda00"/>`+portTag(tx,ty,item.ref,59)
   }else{
    html+=boardLeaders(item.points.map(p=>{
     const [a,b]=xy(p)
     return {...p,u:W/2+(a-cx)/d,v:H/2+(b-cy)/d}
    }),W,H)
   }
  }
  if(current){
   svg.setAttribute('viewBox',`0 0 ${W} ${H}`)
   svg.innerHTML=html
   legend.textContent=html?current.ref+' · PCB pad positions through housing · '+(face===1?'Top':'Underside'):'Select the connector again or reset to face its pads.'
  }else svg.insertAdjacentHTML('beforeend',html)
  return [s*65534,-cx,-cy]
 }
 return {paint,clear,get active(){return !!current}}
}

// Use short signal names on leaders. Preserve exact CAD nets in the list below.
function shortNet(net){
 return net.replace(/^PHY[01]O_/,'').replace(/^CON_ENC/,'').replace(/_U[12]/,'')
  .replace(/_P$/,'+').replace(/_N$/,'−').replace('Unassigned','N/A').replace('+5V0','+5V')
}
function boardLeaders(points,W,H){
 const coords=points.filter(p=>p.u>0&&p.u<W&&p.v>0&&p.v<H)
 if(!coords.length)return ''
 const signal=coords.filter(p=>!/^MP|^0$/.test(p.num))
 const tabs=coords.filter(p=>!signal.includes(p))
 const horizontal=Math.max(...signal.map(p=>p.u))-Math.min(...signal.map(p=>p.u))>=Math.max(...signal.map(p=>p.v))-Math.min(...signal.map(p=>p.v))
 const ordered=signal.sort((a,b)=>horizontal?a.u-b.u:a.v-b.v)
 let lines='',labels=''
 function add(p,x,y,width){
  const name=shortNet(p.net),text=p.num+' '+name
  const color=/TX|^A[+−]/.test(name)?'#1553a1':/RX|^B[+−]/.test(name)?'#006d54':name.includes('+2')||name.includes('+5')?'#92480b':'#273c4a'
  const edge=x<W/2?3:W-3
  const bend=tabs.includes(p)&&horizontal?' L'+edge+' '+p.v+' L'+edge+' '+y:''
  const path='M'+p.u+' '+p.v+bend+' L'+x+' '+y
  lines+=`<path fill="none" d="${path}" stroke="white" stroke-width="4"/><path fill="none" d="${path}" stroke="${color}" stroke-width="2"/><circle cx="${p.u}" cy="${p.v}" r="4" fill="${color}" stroke="white" stroke-width="1.5"/>`
  labels+=`<rect x="${x-width/2}" y="${y-12}" width="${width}" height="24" rx="6" fill="${color}"/><text x="${x}" y="${y+4}" style="font-size:${Math.min(12,(width-5)/(text.length*.65))}px">${esc(text)}</text>`
 }
 const split=signal.length>4
 const tabsBelow=tabs.length&&tabs.reduce((s,p)=>s+p.v,0)/tabs.length>H/2
 for(const [j,p] of ordered.entries()){
  const row=split?j%2:Number(!tabsBelow)
  const n=split?Math.ceil((signal.length-row)/2):signal.length
  const k=split?Math.floor(j/2):j
  if(horizontal){
   const gap=Math.min(130,(W-10)/n)
   add(p,W/2+(k-(n-1)/2)*gap,row?H-(tabsBelow?59:22):(tabs.length&&!tabsBelow?59:22),Math.min(gap-4,Math.max(66,14+8*(p.num.length+shortNet(p.net).length))))
  }else{
   add(p,row?W-46:46,H/2+(k-(n-1)/2)*Math.min(54,(H-70)/n),86)
  }
 }
 tabs.sort((a,b)=>a.u-b.u).forEach((p,j)=>add(p,j?W-49:49,tabsBelow?H-19:19,92))
 return lines+labels
}
