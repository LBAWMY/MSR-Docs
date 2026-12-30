"use strict";
const customBoards=[
 ['TMCT0120','TMCT0120-BOM.xlsx','Instrument driver · 2 boards per Motorpack'],
 ['ALED00110','ALED00110-BOM.xlsx','RGB indicator · 1 board per Motorpack'],
 ['KIT3032S','KIT3032S-BOM.xlsx','Optical sensor · 1 board per Motorpack']
]
const boardFiles=customBoards.map(([id,f])=>'electronics/boards/'+id+'/bom/'+f)
const supplierSlots='<h2>Manufacturer downloads</h2><p>Each package will include the approved parts list, fabrication and drill files, placement data, drawings and inspection criteria.</p>'+customBoards.map(([id])=>'<div class="board-row"><strong>'+id+' · PCBA package</strong><span>Awaiting approval</span></div>').join('')
docs.electronics[1]=['Board BOM downloads',
 '<p>Download the Excel parts list for each custom board. Quantities are per board. The board ZIP files retain the original workbooks.</p>'+
 customBoards.map(([id,f,desc],i)=>'<div class="board-row"><div><strong>'+id+'</strong><small>'+desc+'</small></div>'+dl(file(boardFiles[i]),'Excel · '+f.split('.').pop().toUpperCase())+'</div>').join('')+
 '<p class="note"><strong>For review only.</strong> The original quote covers 243 parts per TMCT0120. Include two customer-supplied 2023960807 connectors (row 20) for a total of 245 per board. Confirm the revision, capacitor ratings, connectors and optional headers before ordering.</p><p>Purchase the '+a('electronics/slider','DEN-XCR-E slider drive')+' as a complete unit.</p>']
docs.electronics[6][1]=docs.electronics[6][1].replace(/<p>.*?<\/p>/,'<p>Explore the connections in the harness drawing. Colors identify functions. Boards and motors share a physical scale within each view. Cable routes are illustrative. Check the table below for unresolved endpoints before wiring.</p><div id="routes"></div><h2>Harness schedule</h2>')
docs.electronics[5][1]=docs.electronics[5][1].replace(/<p>.*?<\/p>/,'<p>Explore W01–W15 from the harness drawing. Blocks beside a board represent logical ports. Colors distinguish paths. CAD models share a physical scale within each view. Generic devices, cable routes and pin markers are illustrative.</p><div id="routes"></div><h2>Harness schedule</h2>')
// Retain the source IDs. The instrument stop targets extend W08's scope.
const switchView=['Photoelectric switch','sensor','5 V supply → KIT3032S → Denali P2',['W16 · 5 V feed → underside pad 5','W17 · Top pad 2 Output1 → P2, contact unresolved'],'P2 is a logical destination only. W17 says IN2+ while W13 uses IN2 for the negative limit. Verify the contact, signal levels, supply and ground return before wiring.']
const harnessRows=docs.electronics[6][1].match(/<tr><td>W1[67]<\/td>.*?<\/tr>/g)
if(harnessRows?.length===2){
 docs.electronics[5][1]=docs.electronics[5][1].replace('</table>',harnessRows.join('')+'</table>')
 docs.electronics[6][1]=docs.electronics[6][1].replace(harnessRows.join(''),'').replace('<h2>Harness schedule</h2>','<p>'+a('electronics/6/sensor','See W16–W17 in the Chapter 6 harness schedule')+'</p><h2>Harness schedule · W18–W29</h2>')
}
docs.electronics[5][1]=docs.electronics[5][1]
 .replace('W01–W15','W01–W17')
 .replace('<td>Denali STO</td><td>Stop request</td><td>No complete safety circuit</td>','<td>Denali STO, Driver A and Driver B</td><td>Emergency stop</td><td>Drawing shows Denali only. Both instrument board interfaces remain open.</td>')
 .replace('The drawing shows a single E-stop to STO line.', 'The emergency stop must cover the slider and all four instrument axes. The original W08 drawing shows only the Denali STO path.')
 .replace('Sensor output','Photoelectric switch output')
function routeViews(chapter6){
 return chapter6?[
 ['Power','supply','24 V supply · XT30U-M branches',['W01 · Supply to XT30U-M','W02 · Denali P1','W03 · Driver A J1','W04 · A J6 → B J1'],'The drawing leaves polarity, protection and pass-through rating open. Each line represents a supply path.',['#39424e','#d43a36','#df9410','#7d4ec0']],
 ['I/O station','station','EK1100 · Foot pedal and light control',[]],
 ['Foot pedal','pedal','Foot pedal → Beckhoff digital input → EK1100',[]],
 ['Light control','light','EK1100 → Voltage output terminal → Light control input',[]],
 ['EtherCAT','bus','C6920 → EK1100 → Denali → Driver A → Driver B',['C6920 → upper RJ45','Lower RJ45 → Denali P3','W06 · P4 → A J4','W07 · A J5 → B J4'],'The EK1100 station handles the foot pedal input and light-control output. W05 in the original drawing omits the station.',['#2273d2','#df9711','#00916b','#7d4ec0']],
 ['Stop','stop','Emergency stop · All five axes',['W08 · Denali STO in drawing','Required · Driver A and Driver B'],'Dashed lines show stop coverage only. The original drawing omits both instrument-board paths. Their interfaces and the complete stop circuit remain unverified.',['#d43a36','#7d4ec0']],
 ['Slider','stage','Linear stage · Motor and two feedback paths',['W09 · P6 → ECXFL32L','W10 · ENX 32 → P5','W11 · SGUI020 → P5'],'Motor and sensors are schematic. Confirm phase assignment, feedback selection and absolute encoder protocol.',['#df9410','#2273d2','#7d4ec0']],
 ['Limits & seat','limits','Pogo contacts · Denali P2 and Driver A U1',['W12 · Positive limit','W13 · Negative limit','W14 · Seat 1','W15 · Seat 2'],'Contact polarity and the IN2 / IN2+ distinction remain open. Seat harness attachment points are unknown.',['#00916b','#7d4ec0','#df9410','#2273d2']],
 switchView
 ]:[
  ['Indicators','indicator','Denali P2 and 24 V supply → ALED00110 → RGB strip',['W20 · 24 V supply','W18 · Red command','W19 · Green command','W21 · RGB output'],'The drawing omits the power return and blue command.'],
  ['Drivers A + B','channel','J2 motor outputs and J3 encoder inputs',[]]
 ]
}
function showRoutes(chapter6){
 const views=routeViews(chapter6)
 const root=$('#routes')
 root.innerHTML='<div class="switch">'+views.map(([label])=>'<button>'+label+'</button>').join('')+'</div><div></div>'
 root.firstElementChild.classList.add('route-tabs')
 if(chapter6)root.firstElementChild.classList.add('wiring-tabs')
 const buttons=[...root.querySelectorAll('button')],body=root.lastElementChild
 buttons.forEach((b,i)=>b.onclick=()=>{
  buttons.forEach(x=>x.setAttribute('aria-pressed',x===b))
  const [,key,title,legend,note]=views[i]
  const colors=views[i][5] || (key==='indicator'?['#df9410','#de333e','#129d60','#7750bc']:['#df9410','#2273d2'])
  body.innerHTML='<h3>'+title+'</h3><section class="pcb"></section><div class="route-key">'+legend.map((t,j)=>'<span style="border-color:'+colors[j]+'">'+t+'</span>').join('')+'</div>'
  if(key==='sensor')body.insertAdjacentHTML('beforeend','<p>'+a('electronics/5','KIT3032S pad map and Denali input checks →')+'</p>')
  if(key==='indicator')body.insertAdjacentHTML('beforeend','<p>'+a('electronics/4','ALED00110 pin map')+' · '+dl(file(aledSheet),'Connection sheet · PDF','link')+'</p>')
  const mount={station:mountIOStation,light:mountLight,pedal:mountPedal,channel:mountDrivers,sensor:mountSwitch,indicator:mountIndicators,limits:mountLimits,stage:mountSlider}[key]
  if(mount){
   body.querySelector('.route-key').remove()
   mount(body.querySelector('.pcb'))
  }
  if(key==='stop'){
   body.querySelector('.route-key').remove()
   const box=body.querySelector('.pcb')
   box.insertAdjacentHTML('beforebegin','<p class="note"><strong>Pin locations only. Do not wire from this view.</strong> W08 shows a stop request to Denali STO. It specifies neither the switch contacts nor a safety circuit for the two driver boards. Never connect the Denali STO channels directly to ENABLE.</p>')
   mountAssembly(box,'stopChain','The switch is schematic. The colored paths stop at the gap because the safety circuit is missing. Select a device to inspect its pins. Denali socket positions are approximate.')
   body.insertAdjacentHTML('beforeend',`<h3>What the pins do</h3>
   <p><strong>Denali P3 and P4</strong> · Pin 1 is STO A, pin 2 is the isolated STO return and pin 3 is STO B. Matching pins are linked internally. W08 does not identify which socket is used. ${denaliManual('connectors-guide','Connector guide')} · ${denaliManual('safe-torque-off-sto','Safety manual')}</p>
   <p><strong>Driver A and Driver B</strong> · On each board J4 and J5 pins 1 and 3 share a single ENABLE net. Pin 2 is GND. The board data provides no evidence that ENABLE implements safety-rated torque removal. ${a('electronics/3','Inspect the PCB pads')}</p>
   <p>Keep power isolated until the stop circuit covering all five axes has been designed, documented and validated. ${dl(file('electronics/wiring/harness-schedule.csv'),'W08 harness schedule','link')}</p>`)
  }
  if(key==='supply'){
   body.querySelector('.route-key').remove()
   const box=body.querySelector('.pcb')
   box.insertAdjacentHTML('beforebegin','<p>The 24 V supply branches at the XT30U-M to Denali P1 and Driver A J1. Driver A J6 feeds Driver B J1. Driver B J6 has no onward cable.</p>')
   mountAssembly(box,'powerChain','Denali (49.8 × 26.5 mm) and TMCT0120 (65 × 55 mm) share one scale. Supply and XT30U-M are schematic. Their terminal positions do not specify polarity. Lines show PCB pads and approximate Denali contacts through the housings.')
   body.insertAdjacentHTML('beforeend',`<p class="note"><strong>Before powering up</strong> · With power disconnected, verify the actual connector polarity and continuity. Confirm supply protection and the current rating of the J6 pass-through. The harness schedule leaves these open.</p>
   <p><strong>Denali P1</strong> · Pin 1 is +V_BUS and pin 2 is GND_P. ${denaliManual('connectors-guide','Novanta connector guide')}</p>
   <p><strong>TMCT0120 J1 and J6</strong> · The lines follow pad 1 (+24 V) and pad 2 (GND). The PCB also assigns pad 4 to +24 V and pad 3 to GND. No extra wires are shown for these pads. ${a('electronics/3','Inspect the board pads')}</p>`)
  }
  if(key==='bus'){
   body.querySelector('.route-key').remove()
   const box=body.querySelector('.pcb')
   box.insertAdjacentHTML('beforebegin','<p>The green link runs from the C6920 to the upper EK1100 socket. Select the first link to inspect it. The lower socket feeds Denali P3. <strong>P4 → A J4 (W06) and A J5 → B J4 (W07) show proposed pin pairings.</strong> Verify both cables before use.</p>')
   mountAssembly(box,'chain','Illustrative routing through housings · TMCT0120 PCB pads and approximate Denali socket positions. C6920, EK1100, DEN-XCR-E and both TMCT0120 boards share one scale. RJ45 signal markers are illustrative. The controller endpoint represents the Ethernet port pair. Safety, enable and shield wiring are excluded.')
   box.insertAdjacentHTML('afterend',`<details class="drive-ref"><summary>Beckhoff 3D models · GLB</summary>
   <p>The <a href="https://download.beckhoff.com/download/document/ipc/industrial-pc/C6920_en.pdf">C6920 controller</a> preview uses the basic configuration STEP file. The <a href="https://www.beckhoff.com/en-en/products/i-o/ethercat-terminals/ek-ec1xxx-bk1xx0-ethercat-coupler/ek1100.html">EK1100 coupler</a> uses Beckhoff’s <a href="https://download.beckhoff.com/download/technical_drawings/Fieldbus_Components/EtherCAT_Coupler/stp/EK1100.stp.zip">EK1100-0000 STEP file</a>. The BOM lists C6920-1150-0060. The exact fitted options, mounting holes and port positions are unverified. Use manufacturer drawings for mechanical design.</p>
   <div class="actions">${dl('media/C6920-preview.glb?v=cad6920','C6920 basic · GLB')}${dl('media/EK1100-preview.glb?v=ekstep','EK1100 · GLB')}</div></details>`)
   cableExplorer(body)
  }
  if(key==='bus')body.insertAdjacentHTML('beforeend',stationIO+stationWiring+'<p>'+a('integration/3','Map the station channels in TwinCAT →')+'</p>')
  if(!mount&&!['bus','supply','stop'].includes(key))mountAssembly(body.querySelector('section'),key+'-link',note)
 })
 const requested=location.hash.split('/')[2]
 ;(buttons[views.findIndex(v=>v[1]===requested)]||buttons[0]).click()
}

// ALED00110 connections use PCB pad numbers, independent of the cable viewing direction.
const aledSheet='electronics/ALED00110-connections.pdf'
printEditions.add(aledSheet)
const aled=docs.electronics[3]
aled[0]='ALED00110 RGB strip driver'
aled[1]=aled[1].replace(/<p>.*?<\/p>/,`
 <p>The ALED00110 drives the RGB strip. Denali P2 supplies the red and green commands. Power enters on P1, and J1 connects to the strip.</p>
 <div class="actions">${dl(file(aledSheet),'Connection sheet · PDF','btn primary')}<button class="btn" id="led-route">View 3D wiring</button></div>
 <p>Select <strong>P1</strong> or <strong>J1</strong> to look into the board socket. The wire-side view of the plug may be mirrored.</p>
`).split('<h2>Trace the channel paths')[0]+`
 <p class="note"><a href="#electronics/6/light">Light control at the EK1100 station</a> is a separate wiring question. The harness shows no connection from an I/O terminal to P1. Do not apply the station’s output voltage to the RGB inputs without a verified circuit.</p>
 <h2>P1 · Control inputs and supply</h2>
 <p>Select 2D layout above and locate P1 or J1 to check pad numbers. Check the mating view separately before making the cable.</p>
 <div class="scroll"><table><thead><tr><th>P1 pad</th><th>Signal</th><th>Harness source</th><th>Board path</th></tr></thead><tbody>
 <tr><td>1</td><td>RLED</td><td>W18 · Denali P2 OUT1</td><td>R8 and Q3 control J1-4</td></tr>
 <tr><td>2</td><td>GLED</td><td>W19 · Denali P2 OUT2</td><td>R10 and Q4 control J1-3</td></tr>
 <tr><td>3</td><td>BLED</td><td>Blue command missing</td><td>R12 and Q5 control J1-2</td></tr>
 <tr><td>4</td><td>GND</td><td>Return wire missing</td><td>Board ground</td></tr>
 <tr><td>5</td><td>+24 V</td><td>W20 · Supply</td><td>Shared rail with J1-1</td></tr>
 </tbody></table></div>
 <h2>J1 · RGB strip output (W21)</h2>
 <p><strong>1 · +24 V &nbsp; / &nbsp; 2 · Blue &nbsp; / &nbsp; 3 · Green &nbsp; / &nbsp; 4 · Red</strong></p>
 <p>J1 pads 5 and 6 are unassigned. The test mark W is on BLED. With power isolated, verify strip polarity and wire order, the missing return, blue-channel behavior and command levels before approving the cable.</p>`

function showLedRoute(){
 modal('<h2>Denali P2 and 24 V supply → ALED00110 → RGB strip</h2><section class="pcb"></section>',true)
 mountIndicators($('#inner .pcb'))
 detail.addEventListener('close',()=>$('#inner').replaceChildren(),{once:true})
}

const kit=docs.electronics[4]
kit[0]='KIT3032S photoelectric switch'
kit[1]=kit[1].replace(/<p>.*?<\/p>/,`
 <p>Choose <strong>Signals</strong> to locate Output1 on top, or <strong>Power</strong> to see the 5 V and ground pads underneath. The five solder pads have their own numbers, separate from the six pins on sensor U1.</p>
 <div class="actions"><button class="btn primary" id="sensor-route">View 3D wiring</button></div>
 `).replace('<h2>Hold U1 for identification</h2>',`
 <h2>From the switch to Denali</h2>
 <p class="note"><strong>Denali contact unresolved.</strong> W17 names P2 “IN2+”. W13 already assigns IN2 to the negative limit. The ${denaliManual('connectors-guide','Denali connector guide')} distinguishes digital IN2 from analog AN2+. Neither assignment is confirmed for W17. Keep power isolated until the fitted drive, contact assignment and signal levels are verified.</p>
 <div class="scroll"><table><thead><tr><th>Board pad</th><th>Face</th><th>Net</th><th>Harness record</th></tr></thead><tbody>
 <tr><td>1</td><td>Top</td><td>Input</td><td>Spelled “Intput” in the PCB. Function and wiring unconfirmed.</td></tr>
 <tr><td>2</td><td>Top</td><td>Output1</td><td>W17 to Denali P2. Verify the contact.</td></tr>
 <tr><td>3</td><td>Top</td><td>Output2</td><td>No route shown.</td></tr>
 <tr><td>4</td><td>Bottom</td><td>GND</td><td>Return wire missing from drawing.</td></tr>
 <tr><td>5</td><td>Bottom</td><td>+5 V</td><td>W16 supply. Source unspecified.</td></tr>
 </tbody></table></div>
 <p>${a('electronics/6','Harness schedule')} · ${dl(file('electronics/wiring/pad-nets.csv'),'PCB pad nets','link')}</p>
 <h2>Identify the fitted sensor</h2>`).split('<h2>Check against the harness')[0]
function showSensorRoute(){
 modal(`<h2>${switchView[2]}</h2><section class="pcb"></section>`,true)
 mountSwitch($('#inner .pcb'))
 detail.addEventListener('close',()=>$('#inner').replaceChildren(),{once:true})
}

// Keep the legacy PDF chapters in DATA's source file. Only the web guide is reorganized.
docs.electronics[7]=docs.electronics.pop()
docs.electronics[0][1]=docs.electronics[0][1].replace(/Start with the BOM review.*?Driver A is/,'Use the '+a('electronics/2','board BOMs')+' and assembly chapters to inspect the custom boards. Follow the '+a('electronics/6','wiring diagrams')+' and check the '+a('electronics/slider','purchased slider drive')+'. For firmware, drive parameters and TwinCAT, open '+a('integration','Drive setup')+'. Driver A is')
