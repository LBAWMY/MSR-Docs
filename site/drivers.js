"use strict";
function driverOverlay(view,canvas,orient,redraw){
 const tools=document.createElement('div'),stage=document.createElement('div')
 tools.className='chain-controls driver-controls'
 stage.className='uart-stage chain-stage'
 const channels=['A · U1','A · U2','B · U1','B · U2']
 const motors=['MOTOR1','MOTOR2','MOTOR3','MOTOR4']
 const scopes=['Both boards','Driver A','Driver B',...channels]
 const faces=['Both connectors','J2 · Motor','J3 · Encoder']
 const pins=['W','V','U','—','+5 V','GND','—','A−','A+','B−','B+','N−','N+']
 const colors=['#b64912','#996600','#be245e','#637078','#c62236','#283949','#637078','#1255ad','#007bb0','#007653','#59901d','#664399','#993b97']
 const matched=[4,5,7,8,9,10]
 const tabs=list=>'<div class="wire-tabs">'+list.map(t=>'<button>'+t+'</button>').join('')+'</div>'
 tools.innerHTML=tabs(scopes)+tabs(faces)+'<div class="ether-lines"></div><div class="chain-read" aria-live="polite"></div>'
 canvas.before(tools,stage)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 stage.append(canvas,svg)
 const [scopeBar,faceBar,signals,read]=tools.children
 let scope=0,face=0,focus=-1
 const name=i=>(i<3?'J2-'+(i+1):'J3-'+(i-2))+' '+pins[i]
 const visible=k=>!scope||(scope<3?Math.floor(k/2)===scope-1:k===scope-3)
 function update(){
  for(const [bar,value] of [[scopeBar,scope],[faceBar,face]])Array.from(bar.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===value))
  Array.from(signals.children).forEach((b,i)=>{
   b.hidden=face===(i<3?2:1)
   b.setAttribute('aria-pressed',i===focus)
  })
  const k=scope-3
  const prefix=k<0?'':motors[k]+' · W'+(22+k*2)+' / W'+(23+k*2)+' · '
  read.textContent=prefix+(focus<0?['Select a channel or a pin. Dashed lines stop before unverified contacts.','Three J2 outputs, two motor leads. Lead assignment unknown.','Underside view. Select a pin to compare with the ENX 32 reference.'][face]:
   name(focus)+(focus<3?' · Motor lead unknown':matched.includes(focus)?' ↔ ENX 32 pin '+(focus-2)+' '+(focus===4?'VCC':pins[focus])+' · Reference only. Flex order unknown.':pins[focus]==='—'?' · Unassigned PCB pad':' · No index input match on the ENX 32 reference.'))
  redraw()
 }
 function select(s,f,i){
  const angle=f===2?Math.PI:0
  orient(angle,angle)
  scope=s;face=f;focus=i;update()
 }
 Array.from(scopeBar.children).forEach((b,i)=>b.onclick=()=>select(i,face,focus))
 Array.from(faceBar.children).forEach((b,i)=>b.onclick=()=>select(scope,i,-1))
 pins.forEach((p,i)=>{
  const b=document.createElement('button')
  b.textContent=name(i)
  b.setAttribute('aria-label',name(i))
  b.style.setProperty('--wire',colors[i])
  b.onclick=()=>{focus=focus===i?-1:i;update()}
  signals.append(b)
 })
 function clear(){scope=face=0;focus=-1;update()}
 update()
 function project(m,size,w,h,d,zoom){
  const data=window.driverChannels,W=w/d,H=h/d,near=scope>=3
  const cx=near?data[scope-3].j2[1][0]:[0,-38,38][scope],cy=near?3:0,cz=0
  const scale=zoom*Math.min(W/(near?34:scope?82:166),H/(near?60:142))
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
  function dot(p,color,open,r){
   const [x,y]=xy(p)
   dots+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(open?'white':color)+'" stroke="'+(open?color:'white')+'" stroke-width="1"/>'
  }
  function trace(p,q,color){
   const mid=(p[1]+q[1])/2
   const path='M'+xy(p)+' C'+xy([p[0],mid,p[2]])+' '+xy([q[0],mid,q[2]])+' '+xy(q)
   const width=focus>=0?3:near?2.4:Math.min(1.8,scale*.52)
   lines+='<path fill="none" d="'+path+'" stroke="white" stroke-width="'+(width+.8)+'"/><path fill="none" d="'+path+'" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="5 3"/>'
   dot(p,color,false,near?3:2)
   dot(q,color,true,width+0.6)
  }
  data.forEach(({body,j2,j3,leads,flex},k)=>{
   if(!visible(k))return
   const side=k%2?-1:1,x=j2[1][0]
   const motor=face!==2&&focus<3,encoder=face!==1&&(focus<0||focus>=3)
   if(!near){
    tag(body,motors[k],0,-scale*10)
    tag([x,-20,0],channels[k],-side*17,10)
    if(k%2===0)tag([x+7,-55,0],scopes[1+k/2],0,0)
   }
   if(motor){
    j2.forEach((p,i)=>{
     if(focus<0||i===focus)trace(p,[x+(1-i)*1.7-side*1.8,4,0],colors[i])
     if(near&&(focus<0||focus===i))tag(p,name(i),(1-i)*(m[0]<0?-1:1)*Math.min(62,W/5),30,colors[i])
    })
    leads.forEach((p,i)=>trace(p,[x+(i-.5)*2,22,p[2]],'#86441c'))
    if(near)tag([x,18,0],'Lead order ?',-side*m[0]*62,0,'#86441c')
   }
   if(encoder){
    j3.forEach((p,j)=>{
     const i=j+3
     if(focus>=0&&focus!==i)return
     if(matched.includes(i)){
      const lane=matched.indexOf(i)-2.5
      trace(p,[flex[0]+side*1.6+lane*1.12,16,flex[2]],colors[i])
     }else dot(p,colors[i],false,near?3:1.5)
     if(near&&focus===i)tag(p,name(i),0,30,colors[i])
    })
    if(focus<0||matched.includes(focus)){
     dot(flex,'#006960',true,near?5:3)
     if(near)tag(flex,'Flex order ?',side*m[0]*55,-18,'#006960')
    }
   }
  })
  svg.innerHTML=lines+dots+tags
  return [scale*d*65534/400,dx*d,dy*d]
 }
 return {project,clear,locate(){}}
}
function mountDrivers(box){
 box.insertAdjacentHTML('beforebegin','<p class="note"><strong>Pin locations only. Keep power disconnected.</strong> The harness identifies each cable, but the motor and encoder contact order is unverified. W28 and W29 connect B · U2 to MOTOR4 and its encoder.</p>')
 mountAssembly(box,'driverChain','Solid dots mark PCB pads and motor leads. Open circles mark unresolved connections. J2 is on top and J3 underneath. The motors and TMCT0120 boards share the same scale.')
 box.insertAdjacentHTML('afterend',`<h3>Check the harness before wiring</h3>
 <div style="overflow-x:auto"><table><thead><tr><th>Driver</th><th>Motor</th><th>J2 drive</th><th>J3 feedback</th></tr></thead><tbody>
 <tr><td>A · U1</td><td>MOTOR1</td><td>W22</td><td>W23</td></tr>
 <tr><td>A · U2</td><td>MOTOR2</td><td>W24</td><td>W25</td></tr>
 <tr><td>B · U1</td><td>MOTOR3</td><td>W26</td><td>W27</td></tr>
 <tr><td>B · U2</td><td>MOTOR4</td><td>W28</td><td>W29</td></tr></tbody></table></div>
 <p><strong>J2 · Motor</strong> — Pin 1 is W, 2 is V and 3 is U. The <a href="https://www.maxongroup.com/maxon/view/product/motor/dcmotor/DCX/DCX16/DCX16S01GBSL651?download=show">DCX 16 S</a> is brushed. The model has two leads. Confirm the drive configuration and approved output pair before connecting either lead.</p>
 <p><strong>J3 · Encoder</strong> — The <a href="https://www.maxongroup.com/medias/sys_master/root/9407676710942/Cataloge-Page-EN-491.pdf">ENX 32 MILE reference</a> uses a header. The model shows a flex cable. Verify the fitted encoder, supply and cable orientation before using this comparison.</p>
 <div style="overflow-x:auto"><table><thead><tr><th>J3 pins</th><th>PCB signals</th><th>ENX 32 reference pins</th></tr></thead><tbody>
 <tr><td>2 / 3</td><td>+5 V / GND</td><td>2 / 3</td></tr>
 <tr><td>5 / 6</td><td>A− / A+</td><td>5 / 6</td></tr>
 <tr><td>7 / 8</td><td>B− / B+</td><td>7 / 8</td></tr>
 <tr><td>9 / 10</td><td>N− / N+</td><td>No index channel</td></tr>
 <tr><td>1 / 4</td><td>Unassigned</td><td>Unused</td></tr></tbody></table></div>
 <p>${a('electronics/3','Inspect the PCB pads')} · ${dl(file('electronics/wiring/harness-schedule.csv'),'Harness schedule','link')}</p>`)
}
