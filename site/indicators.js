"use strict";
function indicatorOverlay(view,canvas,orient,redraw){
 const tools=document.createElement('div'),stage=document.createElement('div')
 tools.className='chain-controls indicator-controls'
 stage.className='uart-stage chain-stage'
 const views=['All devices','P2 → P1','24 V → P1','J1 → Strip']
 const signals=['Red','Green','Blue','+24 V','GND']
 const colors=['#c52e39','#007553','#145eb5','#ab6200','#354352']
 const input=['1 · RLED','2 · GLED','3 · BLED','5 · +24 V','4 · GND']
 const output=['4 · Red','3 · Green','2 · Blue','1 · +24 V']
 const hints=['Solid lines show harness assignments. Dashed lines show missing wires or unverified strip order.',
  'W18 and W19 · Verify command levels. No source is documented for BLED.',
  'W20 · The supply feeds P1-5. The return from P1-4 is undocumented.',
  'W21 · Numbers identify J1 contacts. Check polarity and contact order on the fitted strip.']
 const traceText=['W18 · P2-7 OUT1 → P1-1 RLED   /   W21 · J1-4 → Red',
  'W19 · P2-9 OUT2 → P1-2 GLED   /   W21 · J1-3 → Green',
  'P1-3 BLED · Command missing   /   W21 · J1-2 → Blue',
  'W20 · Supply → P1-5   /   W21 · J1-1 → Strip +24 V',
  'P1-4 GND · The harness omits the return connection.']
 const groups=[[0,1,2,3,4],[0,1,2],[3,4],[0,1,2,3]]
 tools.innerHTML='<div class="wire-tabs">'+views.map(t=>'<button>'+t+'</button>').join('')+'</div><div class="ether-lines">'+signals.map((t,i)=>'<button style="--wire:'+colors[i]+'">'+t+'</button>').join('')+'</div><div class="chain-read" aria-live="polite"></div>'
 canvas.before(tools,stage)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 stage.append(canvas,svg)
 const tabs=[...tools.firstChild.children],buttons=[...tools.children[1].children]
 let mode=0,focus=-1
 function update(){
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',mode===i))
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',focus===i))
  tools.lastChild.textContent=focus<0?hints[mode]:traceText[focus]
  redraw()
 }
 tabs.forEach((b,i)=>b.onclick=()=>{orient(0,0);mode=i;update()})
 buttons.forEach((b,i)=>b.onclick=()=>{
  if(!groups[mode].includes(i))orient(0,0)
  focus=focus===i?-1:i;update()
 })
 function clear(){mode=0;focus=-1;update()}
 function project(m,size,w,h,d,zoom){
  const {p1,p2,j1,strip,source}=window.indicatorContacts
  const W=w/d,H=h/d
  const [cx,cy,cz,span]=[[0,0,0,169],[-31,4,5,63],[-31,-20,2,64],[42,-4,0,64]][mode]
  const scale=mode?Math.min(W,H)*zoom/span:Math.min(size*400/65534,W*zoom/span,H*zoom/154)
  const X=(x,y,z)=>scale*(x*m[0]+y*m[3]+z*m[6]),Y=(x,y,z)=>-scale*(x*m[1]+y*m[4]+z*m[7])
  const dx=-X(cx,cy,cz),dy=-Y(cx,cy,cz)
  const xy=p=>[W/2+dx+X(...p),H/2+dy+Y(...p)]
  let lines='',tags='',dots=''
  function tag(p,label,ox,oy,color='#253c44'){
   const [x,y]=xy(p),font=W<460?10:12,width=font*.61*label.length+13
   if(x<0||x>W||y<0||y>H)return
   const u=Math.max(width/2+2,Math.min(W-width/2-2,x+ox)),v=Math.max(12,Math.min(H-12,y+oy))
   tags+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+color+'" stroke-width="1.6"/><rect x="'+(u-width/2)+'" y="'+(v-10)+'" width="'+width+'" rx="5" height="20" fill="'+color+'"/><text x="'+u+'" y="'+(v+4)+'" style="font-size:'+font+'px">'+label+'</text>'
  }
  function wire(i,a,b,c,e,open){
   const path='M'+xy(a)+' C'+xy(b)+' '+xy(c)+' '+xy(e)
   const color=colors[i],r=mode?4.4:Math.min(3.6,scale*.85)
   lines+='<g fill="none"><path d="'+path+'" stroke="white" stroke-width="5"/><path d="'+path+'" stroke="'+color+'" stroke-width="'+(focus===i?4:2.8)+'" '+(open?'stroke-dasharray="6 4"':'')+'/></g>'
   for(const p of [a,e]){
    const [x,y]=xy(p),hollow=open&&p===e
    dots+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(hollow?'white':color)+'" stroke="'+(hollow?color:'white')+'" stroke-width="1.5"/>'
   }
  }
  if(!mode){
   tag([-52,67,0],'Denali',0,-11)
   tag([5,14,0],'ALED00110',0,-21)
   tag([-52,-60,0],'24 V supply',0,15)
   tag([65,50,0],'RGB strip',0,-16)
   if(focus<0){
    tag(p2[0],'P2',-30,-21)
    tag(p1[0],'P1',3,-34)
    tag(j1[3],'J1',0,-30)
   }
  }
  for(const i of groups[mode]){
   if(focus!==-1&&i!==focus)continue
   const color=colors[i],p=p1[[0,1,2,4,3][i]]
   if(mode!==3){
    if(i<2){
     const a=p2[i]
     wire(i,a,[a[0]+i*3,4-i*4,14],[-31,p[1],4],p,false)
     if(mode||focus>=0)tag(a,(i?'9 · OUT2':'7 · OUT1'),i?39:-38,mode?-38:-24,color)
    }else if(i===3){
     wire(i,source,[-43,-16,9],[-33,-11,4],p,false)
     if(mode||focus>=0)tag(source,'+24 V',-23,26,color)
    }else{
     const gap=i===2?[-39,-4,2]:[-43,-10,2]
     wire(i,p,[-30,p[1],2],[-33,gap[1],2],gap,true)
     if(mode||focus>=0)tag(gap,i===2?'No command':'Return ?',-25,25,color)
    }
    if(mode||focus>=0)tag(p,input[i],mode?51:25,mode?(i<3?(i-1)*11:i===3?13:-13):24,color)
   }
   if((!mode||mode===3)&&i<4){
    const a=j1[3-i],b=strip[3-i]
    wire(i,a,[42,a[1],5],[46,b[1],4],b,true)
    if(mode||focus>=0){
     tag(a,output[i],mode?-49:-24,mode?(i-1.5)*10:-28,color)
     if(mode)tag(b,signals[i]+' ?',42,0,color)
    }
   }
  }
  svg.innerHTML=lines+dots+tags
  return [scale*d*65534/400,dx*d,dy*d]
 }
 return {project,clear,locate(){}}
}
function mountIndicators(box){
 mountAssembly(box,'indicatorChain','ALED00110 and Denali share one scale. The supply and RGB strip are schematic. Strip contacts are arranged by signal for comparison. Verify the physical order before wiring.')
 box.insertAdjacentHTML('afterend',`<p><strong>W18 and W19 · Commands</strong> — Denali P2-7 (OUT1) feeds P1-1 (RLED). P2-9 (OUT2) feeds P1-2 (GLED). The drawing gives no command source for P1-3 (BLED).</p>
 <p><strong>W20 · Power</strong> — The 24 V supply feeds P1-5. The return from P1-4 (GND) is missing from the drawing.</p>
 <p><strong>W21 · Strip</strong> — J1-1 supplies +24 V. J1-2 is blue, J1-3 green and J1-4 red. The strip pin order is unknown.</p>
 <p class="note">Keep power isolated until the command levels, ground return, blue control and strip polarity are verified. The colors identify signals only.</p>
 <p>${denaliManual('connectors-guide','Denali P2 pinout')} · ${dl(file('electronics/wiring/harness-schedule.csv'),'Harness schedule','link')}</p>`)
}
