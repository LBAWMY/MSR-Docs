"use strict";
// W12–15 identify pairs. No source marker singles out either spring contact.
function limitOverlay(view,canvas,orient,redraw){
 const tools=document.createElement('div'),stage=document.createElement('div')
 tools.className='chain-controls limit-controls'
 stage.className='uart-stage chain-stage'
 const colors=['#00745d','#874299','#b85a09','#2365b0']
 const routes=[
  ['W12','Positive limit','Pogo 1 → P2-3 · IN1','P2-3 · IN1'],
  ['W13','Negative limit','Pogo 2 → P2-5 · IN2','P2-5 · IN2'],
  ['W14','Seat 1','Pogo 3 · IO1_U1 · U1/U1 pad 34 · attachment unknown','IO1_U1 · 34'],
  ['W15','Seat 2','Pogo 4 · IO2_U1 · U1/U1 pad 33 · attachment unknown','IO2_U1 · 33']
 ]
 tools.innerHTML='<div class="wire-tabs">'+['All devices','Denali P2','Driver A · U1'].map(t=>'<button>'+t+'</button>').join('')+'</div><div class="ether-lines">'+routes.map(([id,t],i)=>'<button style="--wire:'+colors[i]+'">'+id+' · '+t+'</button>').join('')+'</div><div class="chain-read" aria-live="polite"></div>'
 canvas.before(tools,stage)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 stage.append(canvas,svg)
 const tabs=[...tools.firstChild.children],buttons=[...tools.children[1].children]
 let mode=0,focus=-1
 function update(){
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',mode===i))
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',focus===i))
  tools.lastChild.textContent=focus<0?['Solid · limit input assignments     /     Dashed · seat nets only, attachment unknown','P2-3 · IN1 positive limit     /     P2-5 · IN2 negative limit','U1/U1 module pads 34 and 33 · No confirmed harness attachment'][mode]:routes[focus][0]+' · '+routes[focus][2]
  redraw()
 }
 tabs.forEach((b,i)=>b.onclick=()=>{orient(0,0);mode=i;update()})
 buttons.forEach((b,i)=>b.onclick=()=>{
  if(mode&&mode!==(i<2?1:2))orient(0,0)
  focus=i===focus?-1:i;update()
 })
 function clear(){mode=0;focus=-1;update()}
 function project(m,size,w,h,d,zoom){
  const W=w/d,H=h/d
  const [cx,cy,cz,span]=[[0,0,0,171],[-44,-9,0,31],[38,-7,1,26]][mode]
  const scale=mode?Math.min(W,H)*zoom/span:Math.min(size*400/65534,W*zoom/span,H*zoom/156)
  const X=(x,y,z)=>scale*(x*m[0]+y*m[3]+z*m[6]),Y=(x,y,z)=>-scale*(x*m[1]+y*m[4]+z*m[7])
  const dx=-X(cx,cy,cz),dy=-Y(cx,cy,cz)
  const xy=p=>[W/2+dx+X(...p),H/2+dy+Y(...p)]
  let paths='',tags=''
  function tag(p,label,ox,oy,color){
   const [x,y]=xy(p),font=W<480?10:12,width=font*.59*label.length+13
   if(x<0||x>W||y<0||y>H)return
   const u=Math.max(width/2+1,Math.min(W-width/2-1,x+ox)),v=Math.max(12,Math.min(H-12,y+oy))
   tags+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+color+'" stroke-width="1.6"/><rect x="'+(u-width/2)+'" y="'+(v-10)+'" width="'+width+'" height="20" rx="5" fill="'+color+'"/><text x="'+u+'" y="'+(v+4)+'" style="font-size:'+font+'px">'+label+'</text>'
  }
  if(!mode){
   tag([-42,-64,0],'Denali · P2',0,12,'#263b4a')
   tag([42,-60,0],'Driver A · U1',0,18,'#263b4a')
  }
  for(let i=0;i<4;i++){
   const seat=i>=2
   if(mode&&mode!==(seat?2:1))continue
   const a=window.limitPairs[[1,0,2,3][i]],b=window.limitEnds[i]
   const active=focus<0||focus===i,color=active?colors[i]:'#97a2aa'
   const side=i===1||i===2?-1:1
   const path='M'+xy(a)+' C'+xy([a[0],13,4])+' '+xy([b[0]+side*2,15,b[2]+4])+' '+xy(b)
   const [x,y]=xy(b),[u,v]=xy(a)
   paths+='<g fill="none" opacity="'+(active?1:.28)+'"><path d="'+path+'" stroke="white" stroke-width="5"/><path d="'+path+'" stroke="'+color+'" stroke-width="'+(focus===i?4:2.8)+'" '+(seat?'stroke-dasharray="6 5"':'')+'/><circle cx="'+u+'" cy="'+v+'" r="3" fill="white" stroke="'+color+'" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="'+(mode?5:Math.min(3.6,scale*.69))+'" fill="'+color+'" stroke="white"/></g>'
   if(!active)continue
   if(!mode)tag([a[0],60,0],'Pogo '+(i+1),0,-12,color)
   tag(b,W<480&&!mode?(seat?'U1 · '+(36-i):'P2-'+(3+i*2)):routes[i][3],side*(mode?65:W<480?30:49),mode?45:29,color)
  }
  svg.innerHTML=paths+tags
  return [scale*d*65534/400,dx*d,dy*d]
 }
 return {project,clear,locate(){}}
}
function mountLimits(box){
 mountAssembly(box,'limitChain','The schematic models show four contact pairs. The pair order and pin lengths shown for each wire are illustrative. Each line starts between the pins because the harness does not identify the individual signal and return contacts.')
 box.insertAdjacentHTML('afterend',`<p><strong>W12 and W13 · Travel limits</strong> — Pogo 1 goes to P2-3 (IN1) and Pogo 2 to P2-5 (IN2). Verify contact polarity and returns. W17 calls the photoelectric input “IN2+”. Resolve that conflict before wiring. P2-6 is analog AN2+. ${denaliManual('connectors-guide','Denali P2 pinout')}</p>
 <p class="note"><strong>W14 and W15 · Seat detection</strong> — The dashed lines locate IO1_U1 and IO2_U1 on module U1/U1, pads 34 and 33. These are PCB references. The harness attachment points are unknown. The exposed IO0, IO1 and IO2 pads carry different nets. Verify the physical connections and returns before applying power.</p>
 <p>${a('electronics/3','Inspect Driver A')} · ${dl(file('electronics/wiring/harness-schedule.csv'),'Harness schedule','link')}</p>`)
}
