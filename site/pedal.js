"use strict";
function pedalOverlay(...args){return stationOverlay('pedal',...args)}
function lightOverlay(...args){return stationOverlay('light',...args)}
function combinedStationOverlay(...args){return stationOverlay('station',...args)}
function stationOverlay(kind,view,canvas,orient,redraw){
 const light=kind==='light',combined=kind==='station'
 const tools=document.createElement('div'),stage=document.createElement('div')
 tools.className='chain-controls'
 stage.className='uart-stage chain-stage'
 const choices=combined?['All signals','Pedal input','E-bus','Light output']:
  light?['Full station','Control voltage','E-bus','Reference']:['Full station','Pedal cable','E-bus']
 tools.innerHTML='<div class="wire-tabs">'+choices.map(t=>'<button>'+t+'</button>').join('')+'</div><div class="chain-read" aria-live="polite"></div>'
 canvas.before(tools,stage)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 stage.append(canvas,svg)
 const tabs=[...tools.firstChild.children]
 let mode=0
 function update(i){
  mode=i
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  tools.lastChild.textContent=(combined?[
   'Teal shows the pedal input. Amber shows the light command. Violet marks the unverified reference.',
   'The pedal sends a digital 0/1 signal to the input terminal. The pressed state is unknown.',
   'The EK1100 exchanges data with both terminals over the internal E-bus.',
   'The voltage output controls the light. Its range, reference and polarity still need verification.'
  ]:light?[
   'Amber shows control voltage, violet shows the reference to verify and blue shows the internal E-bus.',
   'Verify the output range and polarity against the light controller’s input specification.',
   'The EK1100 passes TwinCAT commands to the voltage output terminal through the internal E-bus.',
   'Check the reference at both ends. The drawing does not establish a shared ground or a dedicated return.'
  ]:[
   'Amber shows the 0/1 input path. Blue shows the internal E-bus.',
   'The pedal connector, conductor count and input channel are unknown.',
   'The input terminal sends data to the EK1100 through the internal E-bus. No external jumper is shown.'
  ])[i]
  redraw()
 }
 tabs.forEach((b,i)=>b.onclick=()=>{orient(0,0);update(i)})
 update(0)
 function project(m,size,w,h,d,zoom){
  const W=w/d,H=h/d
  const cable=mode===1||mode===3
  const [cx,cy,cz,span,height]=combined?[0,0,0,152,132]:cable?[0,light?0:9,0,82,74]:mode===2?[-38,0,0,79,111]:[0,0,0,155,113]
  const scale=zoom*Math.min(W/span,H/height)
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
  const amber='#a55300',blue='#145ca5'
  function route(path,color,dashed){
   lines+='<g fill="none" stroke-linecap="round"><path d="'+path+'" stroke="white" stroke-width="7"/><path d="'+path+'" stroke="'+color+'" stroke-width="4" '+(dashed?'stroke-dasharray="7 7"':'')+'/></g>'
  }
  if(combined){
   drawStation(window.stationChainEnds,mode,W,H,xy,tag,route,(p,color)=>{
    const [x,y]=xy(p)
    dots+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="white" stroke="'+color+'" stroke-width="2"/>'
   })
  }else{
   if(light&&mode!==2){
    const {output,control}=window.lightChainEnds
    // Offset the two concepts for readability. Neither endpoint represents a pin.
    for(const [id,y,label,color] of [[1,9,'Control voltage',amber],[3,-9,'Reference ?','#703ba6']]){
     if(mode&&mode!==id)continue
     const start=[output[0]+2,y,output[2]],end=[control[0]-2,y,control[2]]
     route('M'+xy(start)+' L'+xy(end),color,true)
     for(const p of [start,end]){
      const [x,v]=xy(p)
      dots+='<circle cx="'+x+'" cy="'+v+'" r="5" fill="white" stroke="'+color+'" stroke-width="2"/>'
     }
     tag([1,y,4],label,0,y>0?-22:22,color)
    }
    tag(cable?[21,14,3]:[46,28,1],cable?'Control input':'Light',0,-25)
   }
   if(!light&&mode!==2){
    const {gland,field}=window.pedalChainEnds
    route('M'+xy(gland)+' C'+xy([-9,24,5])+' '+xy([7,-6,5])+' '+xy(field),amber,true)
    for(const p of [gland,field]){
     const [x,y]=xy(p)
     dots+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="white" stroke="'+amber+'" stroke-width="2"/>'
    }
    tag([0,9,4],mode?'0 / 1 · Pins unknown':'0 / 1',mode?85:42,0,amber)
    tag(mode?gland:[46,32,4],'Foot pedal',mode?43:0,-27)
   }
   if(!cable){
    route('M'+xy([-26,12,4])+' L'+xy([-33,12,4]),blue,false)
    tag([-29.5,12,4],'E-bus',0,-23,blue)
    tag([-46,36,3],'EK1100',-6,-24)
   }
   if(light)tag(cable?[-23,-15,4]:[-23,-34,4],'Voltage output',0,27,'#594283')
   else tag(cable?window.pedalChainEnds.field:[-23,-34,4],'Digital input',cable?-14:0,27,'#006966')
  }
  svg.innerHTML=lines+dots+tags
  return [scale*d*65534/400,dx*d,dy*d]
 }
 return {project,clear(){update(0)},locate(){}}
}
function mountPedal(box){
 box.insertAdjacentHTML('beforebegin','<p class="note"><strong>Schematic only. Do not wire from this view.</strong> The pedal sends a digital 0/1 signal to the input terminal beside the EK1100. The project does not identify the terminal model, channel or pedal pinout.</p>')
 mountAssembly(box,'pedalChain','The EK1100 uses Beckhoff’s STEP model. The pedal and input terminal are generic models. Open circles indicate unknown connections, not physical pin positions.')
 box.insertAdjacentHTML('afterend',`<h3>What needs to be confirmed</h3>
 <div class="scroll"><table><thead><tr><th>Location</th><th>Details needed for a pin map</th></tr></thead><tbody>
 <tr><td>Foot pedal</td><td>Model, electrical output type, voltage, connector orientation and pin functions.</td></tr>
 <tr><td>Beckhoff input terminal</td><td>Order number, position in the station, channel and terminal contact numbers.</td></tr>
 <tr><td>Pedal cable</td><td>Conductor assignments at both ends, including any required supply and return.</td></tr>
 </tbody></table></div>
 <p>The <a href="https://www.beckhoff.com/en-en/products/i-o/ethercat-terminals/ek-ec1xxx-bk1xx0-ethercat-coupler/ek1100.html">Beckhoff EK1100</a> links the I/O terminals to EtherCAT. Its RJ45 sockets carry network traffic. In TwinCAT, match the digital input to the fitted channel. With motion inhibited, record the bit when released and when pressed. Confirm whether 0 or 1 means pressed.</p>
 <p>${a('electronics/6/station','Both I/O modules in 3D')} · ${a('electronics/6/bus','Trace the EtherCAT network')} · ${a('integration/3','TwinCAT setup')}</p>`)
}

function mountLight(box){
 box.insertAdjacentHTML('beforebegin','<p class="note"><strong>Control signal only.</strong> The terminal model, voltage range and light connector are unknown. Keep the output disabled. The dashed paths identify functions to check, not wiring instructions.</p>')
 mountAssembly(box,'lightChain','The EK1100 uses Beckhoff’s STEP model. The output terminal and light are generic. Open circles mark unknown contacts. The light’s power supply is omitted.')
 box.insertAdjacentHTML('afterend',`<h3>Confirm the control interface</h3>
 <div class="scroll"><table><thead><tr><th>Path</th><th>Beckhoff station</th><th>Light controller</th></tr></thead><tbody>
 <tr><td>Control voltage</td><td>Identify the terminal model, channel, output contact and range.</td><td>Verify the control input pin, accepted range and polarity.</td></tr>
 <tr><td>Reference</td><td>Find the specified signal reference for that channel.</td><td>Check the input reference and isolation requirements before connecting any return.</td></tr>
 <tr><td>Light power</td><td>The voltage output provides the command.</td><td>Confirm the supply and its connector separately.</td></tr>
 </tbody></table></div>
 <p>Confirm what 0/1/2 represents before assigning voltages or channel numbers. In TwinCAT, match the physical output channel to its process variable. Confirm the scaling and safe startup value before enabling the output.</p>
 <p>The harness shows Denali controlling the RGB strip through ALED00110. It documents no connection from the Beckhoff output to ALED00110 P1.</p>
 <p>${a('electronics/6/station','Both I/O modules in 3D')} · ${a('electronics/7/indicator','RGB strip wiring')} · ${a('electronics/6/bus','EtherCAT station')} · ${a('integration/3','TwinCAT setup')}</p>`)
}

function drawStation(ends,mode,W,canvasHeight,xy,tag,route,open){
 const input='#007369',output='#ad5300',reference='#70419a',bus='#145ca5'
 const compact=W<530||canvasHeight<430
 // Arrowheads indicate signal flow. The open endpoints are schematic.
 function signal(a,b,color,direction){
  const start=xy(a),end=xy(b)
  route('M'+start+' L'+end,color,true)
  open(a,color);open(b,color)
  if(!direction)return
  const dx=end[0]-start[0],dy=end[1]-start[1],length=Math.hypot(dx,dy)
  if(length<36)return
  const x=start[0]+dx*.55,y=start[1]+dy*.55,u=dx/length,v=dy/length
  route('M'+[x-7*u-5*v,y-7*v+5*u]+' L'+[x,y]+' L'+[x-7*u+5*v,y-7*v-5*u],color,false)
 }
 tag([-46,36,3],'EK1100',-10,-23)
 tag([47,48,0],'Foot pedal',0,-21)
 tag([47,-48,0],'Light',0,21)
 tag([-23,35,3],compact?'DI':'Digital input',12,-25,input)
 tag([-10.5,-36,3],compact?'AO':'Voltage output',-34,34,output)
 if(!mode||mode===1){
  signal(ends.pedal,ends.digital,input,true)
  tag([1,28,2],'0 / 1',-10,-23,input)
 }
 if(!mode||mode===3){
  signal(ends.voltage,ends.light,output,true)
  signal(ends.reference,ends.common,reference,false)
  tag([9,-18,4],compact?'Control':'Control voltage',4,-22,output)
  tag([9,-31,4],compact?'Ref ?':'Reference ?',10,24,reference)
 }
 if(!mode||mode===2){
  route('M'+xy([-33,0,5])+' L'+xy([-10.5,0,5]),bus,false)
  tag([-27,0,5],'E-bus',-22,21,bus)
 }
}
function mountIOStation(box){
 box.insertAdjacentHTML('beforebegin','<p>The pedal feeds the digital input. TwinCAT commands the light through the voltage output. Both terminals communicate with the EK1100 over the blue E-bus path.</p>')
 mountAssembly(box,'stationChain','Schematic only. The EK1100 uses Beckhoff’s STEP model. Both terminals, their order, the pedal and the light are illustrative. Open circles indicate unverified contacts. The light supply is omitted.')
 box.insertAdjacentHTML('afterend',`<p class="note"><strong>Before wiring</strong> · Confirm both terminal models, channels and connector pinouts. Check the pedal’s pressed state and the light’s control voltage and reference. Keep the output disabled until verified.</p>
 <p>${a('electronics/6/pedal','Foot pedal details')} · ${a('electronics/6/light','Light control details')} · ${a('integration/3','TwinCAT setup')}</p>`)
}
