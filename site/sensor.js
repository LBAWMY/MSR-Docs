"use strict";
function switchOverlay(view,canvas,orient,redraw){
 const tools=document.createElement('div'),stage=document.createElement('div')
 tools.className='chain-controls sensor-controls'
 stage.className='uart-stage chain-stage'
 const colors=['#b52d28','#354657','#135ea4']
 const views=['All devices','KIT · Top','KIT · Underside','Denali P2']
 const wires=['W16 · +5 V','GND · Return','W17 · Output1']
 const hints=['Pad 5 receives +5 V. The ground return and P2 contact are unresolved.',
  'Top pad 2 · Output1. Pads 1 and 3 have no documented harness route.',
  'Underside pads 5 and 4 · The return wire is missing from the drawing.',
  'Reference only · P2-5 is IN2. P2-6 is analog AN2+. Neither is confirmed for W17.']
 const routes=['W16 · Unspecified 5 V source → KIT underside pad 5','Underside pad 4 · GND. The supply return is undocumented.','W17 · Top pad 2 → P2 housing. The drawing names “IN2+” without a matching contact.']
 tools.innerHTML='<div class="wire-tabs">'+views.map(t=>'<button>'+t+'</button>').join('')+'</div><div class="ether-lines">'+wires.map((t,i)=>'<button style="--wire:'+colors[i]+'">'+t+'</button>').join('')+'</div><div class="chain-read" aria-live="polite"></div>'
 canvas.before(tools,stage)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 stage.append(canvas,svg)
 const tabs=[...tools.firstChild.children],buttons=[...tools.children[1].children]
 let mode=0,focus=-1
 function update(){
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',mode===i))
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',focus===i))
  tools.lastChild.textContent=focus<0?hints[mode]:routes[focus]
  redraw()
 }
 tabs.forEach((b,i)=>b.onclick=()=>{
  const angle=i===2?Math.PI:0
  orient(angle,angle);mode=i;update()
 })
 buttons.forEach((b,i)=>b.onclick=()=>{
  if(mode&&((mode===2)!==(i<2)))orient(0,0)
  focus=focus===i?-1:i;update()
 })
 function clear(){mode=0;focus=-1;update()}
 function project(m,size,w,h,d,zoom){
  const {pads,pins,source,socket}=window.sensorContacts
  const W=w/d,H=h/d
  const [cx,cy,cz,span]=[[0,0,0,164],[-36,38,0,26],[-36,38,0,26],[18,-12,12,39]][mode]
  const scale=mode?Math.min(W,H)*zoom/span:Math.min(size*400/65534,W*zoom/span,H*zoom/169)
  const X=(x,y,z)=>scale*(x*m[0]+y*m[3]+z*m[6]),Y=(x,y,z)=>-scale*(x*m[1]+y*m[4]+z*m[7])
  const dx=-X(cx,cy,cz),dy=-Y(cx,cy,cz)
  const xy=p=>[W/2+dx+X(...p),H/2+dy+Y(...p)]
  let lines='',markers='',tags=''
  function tag(p,label,ox,oy,color='#233e47'){
   const [x,y]=xy(p),font=W<465?10:12,width=font*.61*label.length+14
   if(x<0||y<0||x>W||y>H)return
   const u=Math.max(width/2+2,Math.min(W-width/2-2,x+ox)),v=Math.max(12,Math.min(H-12,y+oy))
   tags+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+color+'" stroke-width="1.5"/><rect x="'+(u-width/2)+'" y="'+(v-10)+'" width="'+width+'" height="20" rx="5" fill="'+color+'"/><text x="'+u+'" y="'+(v+4)+'" style="font-size:'+font+'px">'+label+'</text>'
  }
  function mark(p,color,open=false){
   const [x,y]=xy(p)
   markers+='<circle cx="'+x+'" cy="'+y+'" r="'+(mode?5:3.8)+'" fill="'+(open?'white':color)+'" stroke="'+(open?color:'white')+'" stroke-width="1.7"/>'
  }
  function trace(i,a,b,c,e){
   const path='M'+xy(a)+' C'+xy(b)+' '+xy(c)+' '+xy(e)
   lines+='<g fill="none"><path d="'+path+'" stroke="white" stroke-width="5.5"/><path d="'+path+'" stroke="'+colors[i]+'" stroke-width="'+(focus===i?4:3)+'" '+(i?'stroke-dasharray="7 5"':'')+'/></g>'
   mark(a,colors[i]);mark(e,colors[i],i!==0)
  }
  if(!mode){
   tag([-36,56,0],'KIT3032S',0,-40)
   tag([40,64,0],'5 V supply',0,-16)
   tag([26,-73,0],'Denali',0,10)
  }
  if((!mode||mode===2)&&focus!==2){
   if(focus!==1){
    trace(0,source,[19,11,8],[-9,10,-25],pads[5])
    tag(pads[5],'5 · +5 V',mode?-36:41,-29,colors[0])
    if(!mode)tag(source,'+5 V',18,-27,colors[0])
   }
   if(focus!==0){
    const gap=[-54,6,-18]
    trace(1,pads[4],[-33,11,-24],[-43,6,-20],gap)
    tag(pads[4],'4 · GND',mode?35:-42,-29,colors[1])
    if(!mode)tag(gap,'Return ?',0,20,colors[1])
   }
  }
  if(mode!==2&&(focus<0||focus===2)){
   trace(2,pads[2],[-26,-12,-14],[-7,-9,19],socket)
   if(mode!==3)tag(pads[2],'2 · Output1',mode?50:0,mode?-36:-52,colors[2])
   if(mode!==1)tag(socket,'P2 · Pin ?',-40,mode?-39:24,colors[2])
  }
  if(mode===3){
   pins.forEach((p,i)=>{
    mark(p,'#775018',true)
    tag(p,i?'6 · AN2+':'5 · IN2',65,i?28:-28,'#775018')
   })
  }
  svg.innerHTML=lines+markers+tags
  return [scale*d*65534/400,dx*d,dy*d]
 }
 return {project,clear,locate(){}}
}
function mountSwitch(box){
 mountAssembly(box,'sensorChain','KIT3032S and Denali share one scale. The 5 V supply is illustrative. The overview shows pads through the board. Open the underside to see pads 4 and 5. Dashed paths have an undocumented endpoint.')
 box.insertAdjacentHTML('afterend',`<p><strong>W16 · Power</strong> — The KIT3032S takes +5 V at pad 5. Pad 4 is GND. The harness does not identify the supply or show the return connection.</p>
 <p class="note"><strong>W17 · Verify before wiring.</strong> Output1 leaves top pad 2. The line stops at the P2 housing because the drawing calls the destination “IN2+”. P2-5 is digital IN2, already assigned to the negative limit by W13. P2-6 is analog AN2+. Do not substitute either pin. Confirm input allocation, signal levels and the return path with power isolated.</p>
 <p>${denaliManual('connectors-guide','Denali P2 pinout')} · ${dl(file('electronics/wiring/pad-nets.csv'),'PCB pad nets','link')} · ${dl(file('electronics/wiring/harness-schedule.csv'),'Harness schedule','link')}</p>`)
}
