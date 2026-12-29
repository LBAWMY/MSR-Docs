"use strict";
// Match driveOverlay's connector-local coordinates and slider.py's STEP transform.
function sliderPin(ref,n){
 const [,,,z,pitch,rows,net]=drivePorts[ref]
 const y=drivePorts[ref][2]+(Math.floor((n-1)/rows)-(net.split(' ').length/rows-1)/2)*pitch
 const h=z+(rows===1?0:n%2?-1645:1645)
 // Approximate mating faces measured on the quantized commercial mesh.
 const x=ref==='P6'?28719:31910
 return [-55+(49.8/65530)*(.60*x-.80*h),(49.8/65530)*y,(49.8/65530)*(.80*x+.60*h)-11]
}
function sliderOverlay(view,canvas,orient,redraw){
 const stage=document.createElement('div'),tools=document.createElement('div')
 stage.className='uart-stage chain-stage'
 tools.className='chain-controls slider-controls'
 const modes=['All devices','W09 · Motor','W10 · ENX 32','W11 · SGUI020']
 tools.innerHTML='<div class="wire-tabs">'+modes.map(t=>'<button>'+t+'</button>').join('')+'</div><div class="ether-lines"></div><div class="chain-read" aria-live="polite"></div>'
 canvas.before(tools,stage)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 stage.append(canvas,svg)
 const tabs=[...tools.firstChild.children],bar=tools.children[1],read=tools.lastChild
 // Endpoint positions on the ENX plug are illustrative. Numbers refer to the
 // catalog connector. W09 and W11 terminate at a group, never a guessed pin.
 const wires=[
  ['C','P6',1,'#af4a11'],['B','P6',2,'#c58008'],['A','P6',3,'#c73238'],['PE','P6',4,'#327353'],
  ['A+','P5',13,'#00569f',6],['A−','P5',11,'#008cb7',5],
  ['B+','P5',9,'#006c60',8],['B−','P5',7,'#369579',7],
  ['+5 V','P5',[17,18,19,20],'#c32d42',2],['GND','P5',[1,6,29,30],'#354452',3],
  ['CLK−','P5',[21,22],'#693daf'],['CLK+','P5',[23,24],'#9853b4'],
  ['DATA−','P5',[25,26],'#99346c'],['DATA+','P5',[27,28],'#c7508f']
 ]
 const groups=[[0,4,10],[0,1,2,3],[4,5,6,7,8,9],[10,11,12,13]]
 const notes=['Solid lines match ENX A/B signals. Dashed lines mark unresolved connections.',
  'Select a P6 pin. The motor phase order and PE termination are unverified.',
  'Maxon 10-pin reference · Select a signal to see both pin numbers.',
  'Select a signal to compare ABS1 and ABS2. The SGUI020 pinout is unknown.']
 let mode=0,focus=-1
 function description(i){
  const [label,ref,n,,pin]=wires[i]
  if(i<4)return ref+'-'+n+' · '+(i===3?'Protective earth · termination unknown':'Phase '+label+' · motor lead unknown')
  if(i<10)return 'ENX '+pin+' · '+label+' ↔ P5 '+[n].flat().join(' / ')+(i>=8?' · harness pin unknown':'')
  return label+' · ABS1 P5-'+n[0]+' or ABS2 P5-'+n[1]+' · sensor pin unknown'
 }
 function update(){
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',mode===j))
  bar.innerHTML=groups[mode].map((i,j)=>'<button style="--wire:'+wires[i][3]+'" aria-pressed="'+(i===focus)+'">'+(mode?wires[i][0]:['Motor','Incremental','Absolute'][j])+'</button>').join('')
  ;[...bar.children].forEach((b,j)=>b.onclick=()=>{
   if(!mode)return tabs[j+1].click()
   const i=groups[mode][j]
   focus=focus===i?-1:i
   update()
  })
  read.textContent=focus<0?notes[mode]:description(focus)
  redraw()
 }
 tabs.forEach((b,j)=>b.onclick=()=>{orient(0,0);mode=j;update()})
 function clear(){mode=0;focus=-1;update()}
 function project(m,size,w,h,d,zoom){
  const W=w/d,H=h/d
  const [cx,cy,cz,span]=[[-11,0,0,194],[-24,-22,5,75],[-22,-13,5,70],[-3,19,5,112]][mode]
  const scale=mode?Math.min(W,H)*zoom/span:Math.min(size*240/65534,W*zoom/span,H*zoom/137)
  const X=(x,y,z)=>scale*(x*m[0]+y*m[3]+z*m[6]),Y=(x,y,z)=>-scale*(x*m[1]+y*m[4]+z*m[7])
  const dx=-X(cx,cy,cz),dy=-Y(cx,cy,cz)
  const xy=p=>[W/2+dx+X(...p),H/2+dy+Y(...p)]
  let lines='',tags='',dots=''
  function tag(p,label,ox,oy,color='#203c43'){
   const [x,y]=xy(p),font=W<430?10:12,width=font*.61*label.length+13
   if(x<0||x>W||y<0||y>H)return
   const u=Math.max(width/2+1,Math.min(W-width/2-1,x+ox)),v=Math.max(12,Math.min(H-12,y+oy))
   tags+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+color+'" stroke-width="1.6"/><rect x="'+(u-width/2)+'" y="'+(v-10)+'" width="'+width+'" height="20" rx="5" fill="'+color+'"/><text x="'+u+'" y="'+(v+4)+'" style="font-size:'+font+'px">'+label+'</text>'
  }
  function dot(p,c,r){const [x,y]=xy(p);dots+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width="1"/>'}
  function curve(a,b,c,d,color,dash){
   const path='M'+xy(a)+' C'+xy(b)+' '+xy(c)+' '+xy(d)
   lines+='<g fill="none"><path d="'+path+'" stroke="white" stroke-width="4"/><path d="'+path+'" stroke="'+color+'" stroke-width="'+(focus<0?2.4:3.4)+'" '+(dash?'stroke-dasharray="6 4"':'')+'/></g>'
  }
  const motor=[-2,-40,0],enx=[-1,-25,0],abs=[29.38,36.38,3.33]
  if(!mode){
   tag([-55,14,8],'Denali',0,-20)
   tag([52,-35,12],'ECXFL32L',0,-78)
   tag([38,44,4],'SGUI020',0,-18)
   tag(sliderPin('P6',1),'P6',-28,22)
   tag(sliderPin('P5',19),'P5',-28,-22)
   tag(enx,'ENX 32',42,-35)
   tag(motor,'Phase order ?',-47,38)
   tag(abs,'Pinout ?',-44,29)
  }
  const list=focus>=0?[focus]:mode?groups[mode]:[0,1,2,4,5,6,7,10,11,12,13]
  for(const i of list){
   const [label,ref,n,color,pin]=wires[i]
   const ps=[n].flat().map(num=>sliderPin(ref,num))
   const start=ps[0]
   for(const p of ps)dot(p,color,focus>=0?4.3:Math.min(3.4,scale*.66))
   if(i<3){
    curve(start,[start[0]-6+i*6,-33,36],[-18,-46+i*5,12],motor,color,true)
   }else if(i>=4&&i<10){
    const dest=[pin%2?-.1:-2.65,-20-(Math.ceil(pin/2)-1)*2.54,-1]
    dot(dest,color,focus>=0?4.3:Math.min(3.3,scale*.74))
    if(i<8)curve(start,[-8,-3-(i-4)*3,35],[-12,-23-(i-4)*2,9],dest,color,false)
    if(focus>=0)tag(dest,'ENX '+pin,37,0,color)
   }else if(i>=10){
    const mid=ps[0].map((v,k)=>(v+ps[1][k])/2)
    curve(mid,[-3,8+(i-10)*5,32],[6,35+(i-10)*3,18],abs,color,true)
   }
   if(focus>=0)ps.forEach((p,k)=>tag(p,ref+'-'+[n].flat()[k],k%2?-43:43,k<2?23:-23,color))
  }
  if(mode===1&&focus!==3)tag(motor,'Lead order ?',0,29)
  if(mode===2&&focus<0)tag(enx,'ENX 32',30,35)
  if(mode===3)tag(abs,'SGUI020 · ?',-40,-56)
  svg.innerHTML=lines+dots+tags
  return [scale*d*65534/240,dx*d,dy*d]
 }
 return {project,clear,locate(){}}
}
function mountSlider(box){
 mountAssembly(box,'sliderChain','The STEP models show the integrated motor and encoder, the absolute encoder and the drive at the same scale. Contact markers are illustrative. Verify the installed connectors and harness before wiring.')
 box.insertAdjacentHTML('afterend',`<p><strong>W09 · Motor</strong> — P6 pins 1, 2 and 3 carry C, B and A. Pin 4 is PE. The drawing does not identify motor leads or the PE termination.</p>
 <p><strong>W10 · ENX 32 MILE</strong> — The two-channel encoder has no Z index. The catalog signal matches for A+ and A− are ENX 6 and 5 with P5 13 and 11. B+ and B− use ENX 8 and 7 with P5 9 and 7. ENX 2 is VCC and 3 is GND. Select +5 V or GND to see the available drive contacts. P5-2 is reserved for motor temperature return.</p>
 <p><strong>W11 · SGUI020</strong> — The protocol, ABS channel, pinout and supply are unconfirmed. Dashed lines identify the clock and data groups only. Do not connect both interfaces together.</p>
 <p>${denaliManual('connectors-guide','Novanta P5 and P6 guide')} · <a href="https://www.maxongroup.com/medias/sys_master/root/9407676710942/Cataloge-Page-EN-491.pdf" target="_blank" rel="noopener">Maxon ENX 32 pinout</a> · ${dl(file('electronics/wiring/harness-schedule.csv'),'Harness schedule','link')}</p>`)
}
