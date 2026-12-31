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
 const axisMap = dl(file('integration/configuration/axis-map.csv'),'Axis map · CSV')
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
 <div class="actions">${axisMap}</div>
 <h2>3. Install firmware and set motor parameters</h2>
 <p class="note"><strong>Begin with power isolated.</strong> The emergency stop must cover Denali and both TMCT0120 boards. W08 shows only the Denali path. The Denali requires two safe torque off inputs, and stop coverage for the four instrument motors is unverified. Limit work to offline preparation until a qualified engineer has validated the stop circuit and approved a torque-inhibited bench test. Do not enable motion.</p>
 <p>The source package identifies TMCM-1690-CoE hardware 1.00 and firmware 9.1. Compatibility is unconfirmed. Obtain a verified image and recovery procedure before flashing. The website contains no firmware or approved tuning values. Leave any unidentified motor unconfigured.</p>
 <p><strong>Four passes, two per board.</strong> Complete the following sequence for A/U1, A/U2, B/U1 and B/U2. Each UART connection reaches one chip.</p>
 <ol>
 <li><strong>Identify the module.</strong> Connect TMCL-IDE through the adapter’s serial port. Check the selected module and hardware revision. Record its firmware version and back up existing settings.</li>
 <li><strong>Install firmware.</strong> Open <strong>Tools → Firmware Update</strong>, select the connected module and choose the approved firmware file for that revision. Start the update and wait for completion without interrupting power. Reconnect and verify the reported version.</li>
 <li><strong>Set motor parameters.</strong> Check ADC offsets in the ADCs tab using Update. Enter the matched motor’s pole pairs, maximum RMS current, open-loop RMS current and PWM frequency. For a quadrature encoder using ×4 decoding, set Steps to four times its line count. Review current limits and velocity and position loop settings against the approved axis data.</li>

 </ol>
 <p><a href="https://support.analog.com/en-US/knowledgebase/article/KA-10735" target="_blank" rel="noopener noreferrer">Analog Devices firmware instructions</a></p>
 ${screenGallery('tmcl','TMCL-IDE 4.4.0 · Parameter screens')}
 <p class="setup-source">From the supplied TMCF0120 guide. Select a thumbnail to inspect the screen. The displayed values are examples and have not been approved for the MSR axes.</p>
 <h2>4. Store settings and export a backup</h2>
 <div class="setup-control"><button aria-label="Enlarge the Store control"><span class="store-shot"></span></button>
 <p><strong>Store on the module.</strong> In Control loop settings, locate <strong>Parameters → Store</strong>. After an approved change, reconnect and compare the readback with the axis record.</p></div>
 <div class="setup-control"><button aria-label="Enlarge the Import/Export entry"><span class="export-shot"></span></button>
 <p><strong>Export to a file.</strong> Open <strong>Import/Export</strong> under the selected module. Check which parameter groups your version supports and export those records. The separate <strong>Filters → Export</strong> control only covers filters.</p></div>
 <p>Keep separate files for the original and verified settings. Include the board, channel, serial number, firmware and date in the file name. Record the file location and any settings omitted from the export in the axis map. The supplied screenshots show the controls but omit the final file dialog.</p>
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
 <div class="actions">${dl(file('electronics/motor-drivers/denali-xcr-e/register-index.csv'),'Denali register index · CSV')}</div>
 `],
 ['TwinCAT 3 · Target and device scan',`
 <p>With power isolated, remove the UART adapter and check the ${a('electronics/6/bus','3D EtherCAT pin maps and EK1100 wiring')} before configuring the controller. The ${a('bom/COST-63','Beckhoff C6920-1150-0060')} is the example runtime target. Connect the engineering PC over Ethernet.</p>
 <p class="note"><strong>Begin with power isolated.</strong> The emergency stop must cover Denali and both TMCT0120 boards. W08 shows only the Denali path. The Denali requires two safe torque off inputs, and stop coverage for the four instrument motors is unverified. Limit work to offline preparation until a qualified engineer has validated the stop circuit and approved a torque-inhibited bench test. Do not enable motion.</p>
 <h2>Choose a project</h2>
 <p><strong>New installation.</strong> Create a blank project to identify devices. A scan alone does not install the MSR PLC program.</p>
 <p><strong>Existing installation.</strong> Open a copy of the MSR solution instead. Follow the target and ESI steps below, then <a href="#integration/4">compare the saved devices and load the project</a>.</p>
 <h2>Prepare TwinCAT 3</h2>
 <p>On the engineering PC, open the chosen project in TwinCAT XAE. Obtain the manufacturer’s ${beckhoff('el6070/1036998411','EtherCAT device descriptions (ESI XML)')} for the actual Denali and instrument modules. Install them in the engineering system’s EtherCAT device directory and reopen XAE. The saved Denali XCF contains drive parameters and cannot replace an ESI.</p>
 <p>For a remote C6920, connect to its engineering network and open <strong>Choose Target System → Search (Ethernet)</strong>. Enter the controller name or IP address. Verify the target identity, choose <strong>Add Route</strong> and authenticate. Select the C6920 and check its AMS Net ID. If XAE runs on the controller itself, select the local runtime.</p>
 ${screenGallery('target','TwinCAT 3 · Select the target')}
 <p class="setup-source">Screenshots © Beckhoff Automation · ${beckhoff('tf7xxx_tc3_vision/5404060939','Choose Target System')}. These examples show Beckhoff’s network.</p>
 <h2>Scan a new project</h2>
 <p><strong>Approved bench only.</strong> With torque independently inhibited and the target safe to interrupt, switch the target to Config Mode. Under <strong>I/O → Devices</strong>, select <strong>Scan</strong>. Choose only the dedicated EtherCAT adapter. Confirm <strong>Scan for boxes</strong> to populate the tree with the connected devices. Decline automatic axis creation and Free Run.</p>
 <p>Expand the EtherCAT tree. Verify the EK1100 and its attached I/O terminals upstream of Denali, then check board A and board B. Resolve discrepancies before assigning axes. Record each device’s identity, revision, address and parent board in the axis map. Five motor axes do not establish the number of EtherCAT devices. If a device is missing, check the selected adapter and the cable after the last recognized device with power isolated. For an unknown revision, verify its ESI before continuing.</p>
 ${screenGallery('scan','TwinCAT 3 · Review scanned devices')}
 <p class="setup-source">Screenshots © Beckhoff Automation · ${beckhoff('el6090/2584719371','TwinCAT 3 device scan')}. The MSR installation has no verified scan record.</p>
 <h2>Map the station channels</h2>
 <p>Match the digital pedal input (0/1) and <a href="#electronics/6/light">light-control output</a> to the actual terminal positions and channel numbers in TwinCAT. Record the pedal’s released and pressed states and the verified voltage scaling for the light. Keep the output disabled until the range and safe startup value are confirmed.</p>
 <p>The harness lists Denali’s red and green commands separately under ${a('electronics/7','RGB indicators, W18–W21')}. See the ${a('electronics/4','ALED00110 connection sheet')} for the RGB strip. The harness shows no station output wired to this board.</p>
 <h2>Review Denali settings before mapping axes</h2>
 <p>For the slider, follow the <a href="https://drives.novantamotion.com/mot3/ethercat" target="_blank" rel="noopener noreferrer">MotionLab 3 external master guide</a> for the fitted variant. With TwinCAT as master, MotionLab uses Ethernet over EtherCAT (EoE). Back up the installed settings and compare motor and feedback parameters with the ${a('integration/2','MotionLab configuration record')}. Leave the archived XCF unapplied.</p>
 <h2>Check all five axes</h2>
 <p>Save the project and scan results for review. The project lacks a verified process data object (PDO) map, cycle time and axis scaling. Keep outputs disabled and leave configuration activation, homing and motion tests pending verification.</p>
 <p>Confirm each motor and encoder pair, feedback direction, units and limits. Record the installed firmware and parameter backup for each channel. Compare the configured stop and fault behavior with the approved safety design before testing.</p>
 <p>Record results and independent review in the verification matrix. Keep any axis with unresolved wiring, safety or calibration marked as blocked.</p>
 <p>Archive the tested TwinCAT build, device descriptions, project backup, synchronization and watchdog settings with the verification matrix. Use the configuration and calibration rows in that matrix for sign-off.</p>
 <div class="actions">${axisMap}${dl(file('integration/verification/verification-matrix.csv'),'Verification matrix · CSV')}</div>

 `],
 ['Update and load the MSR project',`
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
 <h2>3. Build and transfer the reviewed configuration</h2>
 <p>Run <strong>Build → Build Solution</strong> and resolve errors. Save the comparison and review the axis map. Stop here until the safety and configuration checks are signed off.</p>
 <p>For authorized commissioning only, verify the target again. <strong>TwinCAT → Activate Configuration</strong> transfers the system configuration. Review the overwrite and Run Mode prompts. <strong>PLC → Login</strong> connects to the PLC runtime. Review any program download against the approved build. Treat <strong>PLC → Start</strong> as a separate operation requiring approval. Confirm the runtime state and diagnostics before connecting the server.</p>
 <p class="setup-source">Beckhoff · <a href="https://infosys.beckhoff.com/content/1033/el2202_el2252/5509666443.html">Adapter selection</a> · <a href="https://infosys.beckhoff.com/content/1033/el47xx/1037001483.html">Scan and compare</a> · <a href="https://infosys.beckhoff.com/content/1033/em7004/2584719371.html">Activation and PLC login</a></p>
 `],
 ['Connect the Linux server to Beckhoff',`
 <p>The GUI runs on the Linux server. It exchanges PLC data with the C6920 over ADS. The C6920 runs TwinCAT and drives a separate EtherCAT network.</p>
 <div class="setup-path"><strong>Linux server</strong> ↔ ADS over Ethernet ↔ <strong>C6920</strong></div>
 <div class="setup-path"><strong>C6920</strong> → EtherCAT → EK1100 → Denali → A → B</div>
 <h2>1. Connect the server network</h2>
 <p>Connect the server to the C6920 engineering Ethernet port directly or through the approved control switch. Leave the EtherCAT port connected to the EK1100. On a direct link, assign unique IP addresses in the same subnet. Check the server interface and the route to the controller.</p>
 <pre>ip -br address
ip route get &lt;C6920-IP&gt;</pre>
 <p>Replace the placeholder with the controller’s IPv4 address. Confirm the reported interface and source IP match the control network. A successful IP check alone does not verify ADS.</p>
 <h2>2. Set up ADS routing</h2>
 <p>Record the C6920 system AMS Net ID from the selected TwinCAT target. The EtherCAT master has a different ID. Record the Linux ADS client’s own AMS Net ID and source IP separately.</p>
 <p>On the C6920, open <strong>TwinCAT router → Static Routes</strong> and add or verify the return route from the Linux client’s AMS Net ID to its control-network IP. Use the site-approved routing method. The engineering PC’s route does not cover a separate Linux server.</p>
 <p>The GUI passes the C6920 AMS Net ID and IP to <code>pyads.Connection</code> on Linux. This creates the client-side route. The saved PLC and GUI both use ADS port <strong>851</strong>. Verify the selected runtime exports <code>MAIN.MotorZerOff</code> and <code>MAIN.JointCurPos</code>.</p>
 <h2>3. Check the endpoints</h2>
 <p>If ADS times out, compare both route entries, the source IP and the controller ID. If a symbol is missing, check the loaded PLC build, symbol export and runtime port. Confirm the UR controller’s IP separately for the GUI’s RTDE connection.</p>
 <p class="setup-source"><a href="https://pyads.readthedocs.io/en/latest/documentation/routing.html">pyads · Linux and PLC routing</a> · <a href="https://infosys.beckhoff.com/content/1033/tc3_system/5210273931.html">Beckhoff · Static routes</a></p>
 `],
 ['Launch the GUI and check ROS 2',`
 <p>Run the PSM1 GUI on the Linux server from a graphical terminal. This version starts its own ROS 2 node through <code>rclpy</code>. It uses a Python entry point and has no separate <code>ros2_control</code> launch file.</p>
 <h2>1. Start the GUI offline</h2>
 <p>From the root of the control repository, source the installed ROS 2 distribution. Replace <code>&lt;distro&gt;</code> with its name. Use the Python environment with PyQt5, Matplotlib, NumPy, pyads, ur_rtde and the ROS 2 message packages installed.</p>
 <pre>source /opt/ros/&lt;distro&gt;/setup.bash
cd MotorPack/5DoF_instrument_v3
python3 msr_interface_gui.py --psm 1</pre>
 <p>Check that the <strong>Arms</strong> and <strong>PSM1</strong> tabs appear. Leave <strong>Control Source → GUI</strong> selected. The window opens before hardware connection. Leave <strong>Apply</strong> untouched for offline checks.</p>
 <h2>2. Verify the node before connecting</h2>
 <p>In a second terminal, source the same ROS 2 environment and use the same ROS_DOMAIN_ID. Inspect the node and topics without publishing commands.</p>
 <pre>ros2 node info /msr_gui_node_psm1
ros2 topic info /PSM1/joint_states
ros2 topic info /PSM1/servo_jp
ros2 topic info /PSM1/jaw/servo_jp
ros2 topic info /PSM1/servo_jv</pre>
 <p>Expect a joint-state publisher and three command subscriptions. Stop if there are unexpected command publishers. Discovery confirms the ROS graph only. Live joint feedback requires both UR and MotorPack connections.</p>
 <h2>3. Connect on an approved bench only</h2>
 <p class="note"><strong>Apply can write to hardware.</strong> It opens UR control and ADS connections and attempts to clear the PLC motor-enable flag. Keep independent motion inhibits in place. Do not use Power On or Move during setup.</p>
 <p>Under <strong>Arms → Connections → PSM1</strong>, enter the UR controller IP, the C6920 IP and the C6920 system AMS Net ID. After approval, select <strong>Apply</strong>. Check UR Status, MotorPack Status and the console separately. Stop on faults or stale feedback.</p>
 <p><strong>Inputs → Control Source → ROS</strong> accepts external commands for all loaded arms. Select it only under a separate approved control test with verified command sources, limits and stop behavior. Switching sources is not a safety stop.</p>
 `]
]
}
