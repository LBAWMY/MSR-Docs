"use strict";
const stationIO = `<section class="station-io" aria-label="EK1100 station signals">
 <h3>EK1100 station · Foot pedal and lighting</h3>
 <div class="io-path"><strong>Foot pedal</strong><span>→</span><b>Digital input · 0/1</b><span>→</span><strong>TwinCAT</strong></div>
 <div class="io-path"><strong>TwinCAT</strong><span>→</span><b>Voltage output terminal</b><span>→</span><strong>Light control input</strong></div>
 <p>The EK1100 connects the I/O terminals to EtherCAT. The input terminal reads the pedal. The output terminal produces the control voltage for the light. Treat this voltage as a control signal. Verify the light’s power connection separately.</p>
 <p><a href="#electronics/6/station">Combined I/O station in 3D</a> · <a href="#electronics/6/pedal">Foot pedal in 3D</a> · <a href="#electronics/6/light">Light control in 3D</a></p>
 </section>`
const stationWiring=` <p>Before wiring, identify the fitted terminal models and channels. Check the pedal’s electrical output and input voltage compatibility and the light controller’s accepted voltage range, reference and polarity. These details are missing from the harness drawing.</p>
 <h2>EtherCAT cables</h2>

 <p>Use the dedicated EtherCAT adapter on the C6920. Keep the engineering network on a separate port. On the <a href="https://www.beckhoff.com/en-en/products/i-o/ethercat-terminals/ek-ec1xxx-bk1xx0-ethercat-coupler/ek1100.html" target="_blank" rel="noopener noreferrer">Beckhoff EK1100</a>, the upper RJ45 receives EtherCAT and the lower RJ45 continues to Denali.</p>
 <div class="scroll"><table><thead><tr><th>Route</th><th>From</th><th>To</th></tr></thead><tbody>
 <tr><td>Coupler input</td><td>C6920 EtherCAT port</td><td>EK1100 upper RJ45</td></tr>
 <tr><td>Coupler output</td><td>EK1100 lower RJ45</td><td>Denali P3</td></tr>
 <tr><td>W06</td><td>Denali P4</td><td>Board A J4</td></tr>
 <tr><td>W07</td><td>Board A J5</td><td>Board B J4</td></tr>
 </tbody></table></div>
 <p><strong>Drawing note.</strong> W05 shows a direct controller-to-Denali cable. This build uses two cables through the EK1100 instead. The original BOM omits the station.</p>
 <p>Board B J5 is the end of this chain. Check the combined network and safety connector pinout against the harness drawing.</p>
`
// Organize the web workflow independently of the archived print chapter numbers.
{
 const setup = 'integration/1'
 const beckhoff = (path,label) => `<a href="https://infosys.beckhoff.com/content/1033/${path}.html" target="_blank" rel="noopener noreferrer">${label}</a>`
 const records=docs.integration
 docs.assembly.push(...records.slice(2,5))
 const shortcut = `<p>${a(setup,'3.3 V UART and firmware setup →','link')}</p>`
 docs.electronics[2][1] += shortcut
 const config=docs.electronics[7][1]
 const splitAt=config.indexOf('<h2>TMCL-IDE')
 const release=docs.electronics[8][1]
 const checks=release.indexOf('<h2>PCB release records')
 if(splitAt<0||checks<0)throw Error('Check the electronics chapter headings')
 const denali=config.slice(0,splitAt)
 docs.electronics[8]=['PCB release checks','<p>Review the manufacturing package and record the inspection results before integration.</p>'+release.slice(checks)]
 const reference=i=>`<details class="drive-ref"><summary>${records[i][0]}</summary>${records[i][1]}</details>`
 docs.electronics[6][1]+=reference(6)
 docs.electronics[5][1]+=reference(5)
 docs.integration=[
 ['TMCT0120 · TMCL-IDE setup',`
 <p>Two <strong>TMCT0120</strong> boards control four instrument motors. Each board has two chips, U1 and U2. Use a 3.3 V USB-to-UART adapter and TMCL-IDE to program one chip at a time. Leave EtherCAT disconnected.</p>
 <p>Configure both boards before moving to the <a href="#integration/2">Denali slider drive</a>. If both drive types are ready, <a href="#integration/3">start TwinCAT setup</a>.</p>
 <h2>1. Locate the UART headers</h2>
 <p>Choose <strong>U1</strong> or <strong>U2</strong> to zoom in on that chip’s P1 header. The labels show the board signals. Connect only one chip at a time with power isolated.</p>
 <div id="uart-board"></div>
 <p>Check the board revision and 3.3 V logic levels. The optional P1 headers have mirrored pin order. Identify pin 1 separately on each side using the ${a('electronics/3','TMCT0120 layout')}.</p>
 <div class="scroll"><table><thead><tr><th>USB–UART adapter</th><th>Selected P1 on U1 or U2</th></tr></thead><tbody>
 <tr><td>GND</td><td>Pin 1 · GND</td></tr>
 <tr><td>TX</td><td>Pin 2 · RXD</td></tr>
 <tr><td>RX</td><td>Pin 3 · TXD</td></tr>
 </tbody></table></div>
 <p>Leave the adapter’s power pin disconnected. Disconnect USB and isolate board power before changing the leads.</p>
 <h2>2. Record the channel assignments</h2>
 <p>Use the ${a('electronics/7/channel','motor and encoder schedule, W22–W29')} to record the physical axis and serial numbers for each channel. Driver B U2 serves MOTOR4. Verify W28 and W29 by continuity before enabling the axis.</p>
 <h2>3. Update firmware in TMCL-IDE</h2>
 <p class="note"><strong>Begin with power isolated.</strong> The emergency stop must cover Denali and both TMCT0120 boards. W08 shows only the Denali path. The Denali requires two safe torque off inputs, and stop coverage for the four instrument motors is unverified. Limit work to offline preparation until a qualified engineer has validated the stop circuit and approved a torque-inhibited bench test. Do not enable motion.</p>
 <p>The source package identifies TMCM-1690-CoE hardware 1.00 and firmware 9.1. Compatibility is unconfirmed. Obtain a verified image and recovery procedure before flashing. The website contains no firmware or approved tuning values. Leave any unidentified motor unconfigured.</p>
 <p><strong>Four passes, two per board.</strong> Complete the following sequence for A/U1, A/U2, B/U1 and B/U2. Each UART connection reaches one chip.</p>
 <ol>
 <li><strong>Identify the module.</strong> Connect TMCL-IDE through the adapter’s serial port. Check the selected module and hardware revision. Record its firmware version and back up existing settings.</li>
 <li><strong>Choose the firmware file.</strong> Open <strong>Tools → Firmware Update</strong>. Check that <strong>Module</strong> matches the connected chip and serial port. Select <strong>Browse</strong> and choose the approved <code>.hex</code> file. Check the filename and <strong>Hex version</strong> against the approved release for this hardware.</li>
 <li><strong>Monitor the write.</strong> Select <strong>Update</strong> once. Watch <strong>Progress</strong> and <strong>Update history</strong>. Keep power and UART connected until the operation finishes.</li>
 </ol>
 ${screenSequence('tmclConnection','TMCL-IDE 4.4.0 · Connection and file selection')}
 ${screenSequence('firmware','TMCL-IDE 4.14.0 · Firmware Update')}
 <p><strong>Verify before continuing.</strong> After a successful update, reconnect to the same chip. Compare the reported firmware version with the approved release and record it for that channel. If the write fails or the version differs, stop and follow the approved recovery procedure.</p>
  <p><a href="https://support.analog.com/en-US/knowledgebase/article/KA-10735" target="_blank" rel="noopener noreferrer">Analog Devices firmware instructions</a></p>
 <h2>4. Set motor parameters</h2>
 <p>Check ADC offsets in the ADCs tab using Update. Enter the matched motor’s pole pairs, maximum RMS current, open-loop RMS current and PWM frequency. For a quadrature encoder using ×4 decoding, set Steps to four times its line count. Review current limits and velocity and position loop settings against the approved axis data.</p>
 ${screenSequence('tmcl','TMCL-IDE 4.4.0 · Parameter screens')}
 <p class="setup-source">From the supplied TMCF0120 guide. The displayed values are examples and have not been approved for the MSR axes.</p>
 <h2>5. Store settings and export a backup</h2>
 ${screenSequence('tmclBackup','TMCL-IDE 4.4.0')}
 <div class="setup-control"><button aria-label="Enlarge the Store control"><span class="store-shot"></span></button>
 <p><strong>Store on the module.</strong> In Control loop settings, locate <strong>Parameters → Store</strong>. After an approved change, reconnect and compare the readback with the axis record.</p></div>
 <div class="setup-control"><button aria-label="Enlarge the Import/Export entry"><span class="export-shot"></span></button>
 <p><strong>Export to a file.</strong> Open <strong>Import/Export</strong> under the selected module. Check which parameter groups your version supports and export those records. The separate <strong>Filters → Export</strong> control only covers filters.</p></div>
 <p>Keep separate files for the original and verified settings. Include the board, channel, serial number, firmware and date in the file name. For each channel, record the file location and any settings omitted from the export. The supplied screenshots show the controls but omit the final file dialog.</p>
 <p>Isolate power before changing P1 connections. After all four readbacks match, isolate power and disconnect the UART adapter.</p>
 <details class="drive-ref"><summary>Source identifiers and tuning notes</summary>${config.slice(config.indexOf('<h2>Encoder and loop review'))}</details>
 `],
 ['DEN-XCR-E · MotionLab 3 setup',`
 <p>One <strong>Denali DEN-XCR-E</strong> controls the linear slider. It drives the ECXFL32L motor through P6 and reads feedback through P5. Use MotionLab 3 for this drive. The TMCL-IDE procedure applies only to the custom boards.</p>
 <h2>1. Identify the installed drive</h2>
 <p class="note"><strong>P1 is the Denali supply connector.</strong> Keep power isolated. Never connect the UART adapter to this port.</p>
 <p>Check the fitted revision against the ${a('electronics/slider','DEN-XCR-E model and connector table')}. Review the ${a('electronics/6/stage','slider motor and feedback paths')} before comparing settings.</p>
 <h2>2. Prepare the MotionLab 3 settings</h2>
 <p>Record the order code, revision and serial number. Compare the installed motor and encoder specifications with the archived values below. Preserve the installed settings before considering an import.</p>
 ${denali.slice(denali.indexOf('<h2>Read the XCF'))}
 <details class="drive-ref"><summary>Archived MotionLab version and drive identity</summary>${denali.slice(0,denali.indexOf('<h2>Read the XCF'))}</details>
 <p>The live MotionLab 3 connection requires an EtherCAT master. Complete the ${a('integration/3','TwinCAT setup')} before reading or backing up the drive settings.</p>
 `],
 ['TwinCAT 3 · Target and device scan',`
 <p>The <a href="https://www.beckhoff.com/en-us/products/ipc/pcs/c69xx-compact-industrial-pcs/c6920.html" target="_blank" rel="noopener noreferrer">Beckhoff C6920</a> is a compact industrial PC for the control cabinet. In the Motorpack, it runs the TwinCAT PLC and controls five motor axes over EtherCAT. The engineering PC runs TwinCAT XAE, where you edit the project and select the C6920 as the target.</p>
 <p>The parts list uses the ${a('bom/COST-63','C6920-1150-0060')} as its example. Connect the engineering PC to the controller’s Ethernet port. Reserve the EtherCAT port for the EK1100 and drives.</p>
 <p>With power isolated, remove the UART adapter and check the ${a('electronics/6/bus','3D EtherCAT pin maps and EK1100 wiring')}.</p>
 <p class="note"><strong>Begin with power isolated.</strong> The emergency stop must cover Denali and both TMCT0120 boards. W08 shows only the Denali path. The Denali requires two safe torque off inputs, and stop coverage for the four instrument motors is unverified. Limit work to offline preparation until a qualified engineer has validated the stop circuit and approved a torque-inhibited bench test. Do not enable motion.</p>
 <h2>Choose a project</h2>
 <p><strong>New installation.</strong> Create a blank project. After selecting the target, <a href="#integration/3/scan">scan the connected devices</a>. The scan identifies hardware. You still need the MSR project for the PLC program.</p>
 <p><strong>Saved MSR solution.</strong> Open a working copy. After selecting the target, <a href="#integration/4">compare the saved device tree with the hardware</a> to preserve existing PLC links.</p>
 <h2>Prepare TwinCAT 3</h2>
 <p>On the engineering PC, open the chosen project in TwinCAT XAE. Obtain the manufacturer’s ${beckhoff('el6070/1036998411','EtherCAT device descriptions (ESI XML)')} for the actual Denali and instrument modules. Install them in the engineering system’s EtherCAT device directory and reopen XAE. The saved Denali XCF contains drive parameters and cannot replace an ESI.</p>
 <p>For a remote C6920, connect to its engineering network and open <strong>Choose Target System → Search (Ethernet)</strong>. Enter the controller name or IP address. Verify the target identity, choose <strong>Add Route</strong> and authenticate. Select the C6920 and check its AMS Net ID. If XAE runs on the controller itself, select the local runtime.</p>
 ${screenSequence('target','TwinCAT 3 · Select the target')}
 <p class="setup-source">Screenshots © Beckhoff Automation · ${beckhoff('tf7xxx_tc3_vision/5404060939','Choose Target System')}. These examples show Beckhoff’s network.</p>
 <h2>Find the controller’s AMS Net ID</h2>
 <p>On the C6920 desktop, right-click the TwinCAT tray icon and select <strong>About TwinCAT</strong>. Record the six numbers in <strong>AMS Net Id</strong> for the ${a('integration/5','server connection')}. On a separate engineering PC, use the selected target’s ${beckhoff('tc3_ads_intro/116159883','AMS Net ID')}. The local About dialog shows the PC’s own ID.</p>
 ${screenSequence('ams','TwinCAT · Identify the local system')}
 <h2>Scan a new project</h2>
 <p><strong>Approved bench only.</strong> With torque independently inhibited and the target safe to interrupt, switch the target to Config Mode.</p>
 ${screenSequence('scan')}
 <p class="setup-source">MSR project captures in views 1 and 4. Views 2 and 3 © Beckhoff Automation · ${beckhoff('el6090/2584719371','Scan I/O devices')}.</p>
 <p>Expand the EtherCAT tree. Compare the EK1100 and its terminals, Denali, then boards A and B with your installation. Record each device’s identity, revision, address and parent board. If a device is missing, check the adapter and inspect the cable after the last recognized device with power isolated. Verify the ESI for any unknown revision.</p>
  <h2>Map the station channels</h2>
 <p>Match the digital pedal input (0/1) and <a href="#electronics/6/light">light-control output</a> to the actual terminal positions and channel numbers in TwinCAT. Record the pedal’s released and pressed states and the verified voltage scaling for the light. Keep the output disabled until the range and safe startup value are confirmed.</p>
 <p>The harness lists Denali’s red and green commands separately under ${a('electronics/7','RGB indicators, W18–W21')}. See the ${a('electronics/4','ALED00110 connection sheet')} for the RGB strip. The harness shows no station output wired to this board.</p>
 <h2>Review Denali settings before mapping axes</h2>
 <p>For the slider, follow the <a href="https://drives.novantamotion.com/mot3/ethercat" target="_blank" rel="noopener noreferrer">MotionLab 3 external master guide</a> for the fitted variant. With TwinCAT as master, MotionLab uses Ethernet over EtherCAT (EoE). Back up the installed settings and compare motor and feedback parameters with the ${a('integration/2','MotionLab configuration record')}. Leave the archived XCF unapplied.</p>
 <h2>Check all five axes</h2>
 <p>Save the project and scan results for review. The project lacks a verified process data object (PDO) map, cycle time and axis scaling. Keep outputs disabled and leave configuration activation, homing and motion tests pending verification.</p>
 <p>Confirm each motor and encoder pair, feedback direction, units and limits. Record the installed firmware and parameter backup for each channel. Compare the configured stop and fault behavior with the approved safety design before testing.</p>
 <p>Document the results and the independent review for each axis. Keep any axis with unresolved wiring, safety or calibration marked as blocked.</p>
 <p>Archive the tested TwinCAT build, device descriptions, project backup, synchronization and watchdog settings with the test results. Obtain sign-off on configuration and calibration.</p>

 `],
 ['Map the drives to the TwinCAT PLC',`
 <p>Use a copy of <code>CMR_LND/CMR_LND.sln</code> from the MSR control repository. The solution contains <strong>CMR_LND1</strong> and the <strong>ENT_Instrument1</strong> PLC. Obtain the matching project and GUI separately from the hardware downloads.</p>
 <p class="note"><strong>Offline review first.</strong> Back up the current target configuration, PLC and calibration. Scanning interrupts operation. Activation can overwrite the target and restart tasks. Keep all drives independently torque-inhibited. The stop circuit and axis checks remain open.</p>
 <h2>1. Match the target and adapter</h2>
 <p>Open the solution in TwinCAT XAE. Use <strong>Choose Target System</strong> to select the intended C6920 and verify its AMS Net ID. Under <strong>I/O → Devices → Device 4 (EtherCAT)</strong>, open <strong>Adapter → Search</strong>. Match the dedicated EtherCAT port by MAC address. The saved adapter belongs to the original machine.</p>
 <h2>2. Compare the installed devices</h2>
 <p>On an approved bench in Config Mode, right-click the existing EtherCAT master and choose <strong>Scan</strong>. Compare the results with the saved tree before accepting changes. Retain the existing master and its links. Decline Free Run and automatic axis creation.</p>
 <div class="scroll"><table><tr><th>Saved project</th><th>Check against the hardware</th></tr>
 <tr><td>Term 1 · EK1100</td><td>EL1809 input and EL9011 end terminal. No light-output terminal appears in this tree. Verify the fitted stack and channel mapping.</td></tr>
 <tr><td>Drive 3 · DEN-XCR-E</td><td>Confirm the slider identity and both feedback sources.</td></tr>
 <tr><td>Drives 4–7 · TMCM-1690</td><td>Trace each device to board A or B and U1 or U2. Verify the physical channel before assigning an axis.</td></tr></table></div>
 <p>For an unknown device, install the matching vendor ESI, reopen XAE and compare again. For a confirmed compatible replacement, right-click the affected device and use <strong>Change to Compatible Type</strong> if offered. Check the revision, PDO sizes, startup parameters, PLC links and NC axis assignments. Stop on any unexplained mismatch.</p>
 <h2>3. Declare the PLC variable and build</h2>
 <p>In the offline project, open <strong>PLC → ENT_Instrument1 → ENT_Instrument1 Project → POUs → MAIN (PRG)</strong>. Check the upper declaration pane for the signal. Reuse the existing symbol and array element when present.</p>
 <p>If the signal is missing, declare it in the appropriate variable block. Use <code>AT %I*</code> for feedback into the PLC and <code>AT %Q*</code> for commands from the PLC. Match the process data object (PDO) type, signedness and bit width. For example, a single 32-bit signed velocity input could be declared as follows.</p>
 <pre>ExampleVelocity AT %I* : DINT;</pre>
 <p>This example illustrates the syntax. The MSR project already uses <code>DriverCurVel</code> for velocity feedback. Select <strong>Build → Build Solution</strong> and resolve errors so the symbol appears in the PLC instance.</p>
 ${screenSequence('declaration')}
 <h2>4. Link the variable to the I/O channel</h2>
 <p>Under <strong>I/O → Devices → Device 4 (EtherCAT)</strong>, expand the device and locate the signal. Right-click the I/O variable and choose <strong>Change Link</strong>. In <strong>Attach Variable</strong>, verify the direction, type, size and channel index. Choose the matching symbol under <strong>ENT_Instrument1 Instance</strong> and confirm with <strong>OK</strong>.</p>
 ${screenSequence('linking')}
 <h2>5. Verify the drive links</h2>
 <p>Select <strong>Drive 3 (DEN-XCR-E) → Process Data</strong>. Compare <strong>In/Out</strong> and <strong>Linked to</strong> with the recorded channel assignments. Repeat for drives 4–7. For velocity feedback, check that each actual velocity input points to the correct <code>MAIN.DriverCurVel</code> element. Stop if any assignment is unclear.</p>
 ${screenSequence('drives','MSR project · Process data and PLC variables')}
 ${screenSequence('pdo','TwinCAT · PDO mapping')}
 <h2>6. Build and transfer the reviewed configuration</h2>
 <p>Run <strong>Build → Build Solution</strong> and resolve errors. Save the comparison and review the channel assignments. Stop here until the safety and configuration checks are signed off.</p>
 <p>For authorized commissioning only, verify the target again. <strong>TwinCAT → Activate Configuration</strong> transfers the system configuration. Review the overwrite and Run Mode prompts. <strong>PLC → Login</strong> connects to the PLC runtime. Review any program download against the approved build. Treat <strong>PLC → Start</strong> as a separate operation requiring approval. Confirm the runtime state and diagnostics before connecting the server.</p>
 ${screenSequence('diagnostics','TwinCAT · PLC diagnostics')}
 <p class="setup-source">Beckhoff · <a href="https://infosys.beckhoff.com/content/1033/tcsystemmanager/1085974155.html">Variable links</a> · <a href="https://infosys.beckhoff.com/content/1033/el2202_el2252/5509666443.html">Adapter selection</a> · <a href="https://infosys.beckhoff.com/content/1033/el47xx/1037001483.html">Scan and compare</a> · <a href="https://infosys.beckhoff.com/content/1033/em7004/2584719371.html">Activation and PLC login</a></p>
 `],
 ['Connect the server to Beckhoff',`
 <p>The Beckhoff C6920 runs the TwinCAT PLC. Its engineering Ethernet port carries ADS traffic from Linux. Its EtherCAT port connects to the drive chain.</p>
 <div class="setup-path"><strong>Linux server</strong> ↔ ADS over Ethernet ↔ <strong>C6920</strong></div>
 <div class="setup-path"><strong>C6920</strong> → EtherCAT → EK1100 → Denali → Driver A → Driver B</div>
 <h2>1. Connect the server network</h2>
 <p>Connect the server to the C6920 engineering Ethernet port directly or through the approved control switch. Leave the EtherCAT port connected to the EK1100. On a direct link, assign unique IP addresses in the same subnet. Check the server interface and the route to the controller.</p>
 <pre>ip -br address
ip route get &lt;C6920-IP&gt;</pre>
 <p>Replace the placeholder with the controller’s IPv4 address. Confirm the reported interface and source IP match the control network. A successful IP check alone does not verify ADS.</p>
 <h2>2. Set up ADS routing</h2>
 <p><strong>Identify both endpoints.</strong> Record the C6920 system AMS Net ID from the selected TwinCAT target. The EtherCAT master has a different ID. Record the Linux client’s AMS Net ID and source IP separately.</p>
 <p><strong>On the C6920</strong>, open <strong>TwinCAT router → Static Routes</strong> and add or verify the return route from the Linux client’s AMS Net ID to its control-network IP. Use the site-approved routing method. The engineering PC’s route does not cover a separate Linux server.</p>
 <p><strong>On Linux</strong>, the GUI passes the C6920 AMS Net ID and IP to <code>pyads.Connection</code>. This creates the client-side route. The saved PLC and GUI both use ADS port <strong>851</strong>. Verify the selected runtime exports <code>MAIN.MotorZerOff</code> and <code>MAIN.JointCurPos</code>.</p>
 <h2>3. Check the endpoints</h2>
 <p>If ADS times out, compare both route entries, the source IP and the controller ID. If a symbol is missing, check the loaded PLC build, symbol export and runtime port. The GUI also connects directly to the UR controller over RTDE. Verify its IP separately from the C6920 address.</p>
 <p class="setup-source"><a href="https://pyads.readthedocs.io/en/latest/documentation/routing.html">pyads · Linux and PLC routing</a> · <a href="https://infosys.beckhoff.com/content/1033/tc3_system/5210273931.html">Beckhoff · Static routes</a></p>
 `],
 ['Set up ROS 2 on the Linux server',`
 <p>Open a graphical terminal in the MSR control repository on Linux. The GUI starts its ROS 2 node with <code>rclpy</code> without a separate launch file.</p>
 <p>Activate the project’s Python environment and source <strong>ROS 2 Humble</strong>. Check that <code>ROS_DISTRO</code> prints <code>humble</code>.</p>
 <pre>source /opt/ros/humble/setup.bash
echo "$ROS_DISTRO"
ls MotorPack/5DoF_instrument_v3/msr_interface_gui.py
python3 -c "import rclpy, PyQt5, matplotlib, numpy"
python3 -c "import pyads, rtde_receive"</pre>
 <p>Resolve missing dependencies, including the project’s ROS 2 message packages.</p>
 <h2>1. Start the GUI offline</h2>
 <p>Run from the repository root.</p>
 <pre>cd MotorPack/5DoF_instrument_v3
python3 msr_interface_gui.py --psm 1</pre>
 <p>Check that the <strong>Arms</strong> and <strong>PSM1</strong> tabs appear. Leave <strong>Control Source → GUI</strong> selected. The window opens before hardware connection. Leave <strong>Apply</strong> untouched for offline checks.</p>
 ${screenSequence('offline','Motorpack GUI · MSR Console')}
 <h2>2. Verify the node before connecting</h2>
 <p>Use a second terminal with the same ROS_DOMAIN_ID. Do not publish commands.</p>
 <pre>source /opt/ros/humble/setup.bash
ros2 node info /msr_gui_node_psm1
ros2 topic info /PSM1/joint_states
ros2 topic info /PSM1/servo_jp
ros2 topic info /PSM1/jaw/servo_jp
ros2 topic info /PSM1/servo_jv</pre>
 <p>Expect a joint-state publisher and three command subscriptions. Stop if there are unexpected command publishers. Discovery confirms the ROS graph only. Live joint feedback requires both UR and MotorPack connections.</p>
 <h2>3. Connect on an approved bench only</h2>
 <p class="note"><strong>Apply can write to hardware.</strong> It opens UR control and ADS connections and attempts to clear the PLC motor-enable flag. Keep independent motion inhibits in place. Do not use Power On or Move during setup.</p>
 <p>In <strong>Arms → Connections</strong>, find the <strong>PSM1</strong> row. Enter the UR controller address in <strong>UR IP</strong>, the C6920 address in <strong>TwinCAT IP</strong> and the controller’s system AMS Net ID in <strong>AmsNetId</strong>. Use your installation’s values. The screenshots show an example network.</p>
 <p>After approval, select <strong>Apply</strong>. Check <strong>UR Status</strong> and <strong>MotorPack Status</strong> separately. Both should read <strong>Connected</strong> while PSM1 remains <strong>DISABLED</strong>. Check the console for errors. Stop if feedback is stale or the state is unexpected.</p>
 <h2>4. Read the Motorpack GUI</h2>
 <p>Compare the examples below without enabling the arm. On the <strong>PSM1</strong> tab, check the instrument name against the fitted tool. The slider uses millimetres and the roll, pitch, yaw and jaw angles use degrees. Leave <strong>Set tool type</strong> and <strong>Move</strong> untouched.</p>
 ${screenSequence('gui','Motorpack GUI · Connection and arm states')}
  <p><strong>Inputs → Control Source → ROS</strong> accepts external commands for all loaded arms. Select it only under a separate approved control test with verified command sources, limits and stop behavior. Switching sources is not a safety stop.</p>
 `]
]
}
