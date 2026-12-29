// Local, on-demand previews. Coordinates are quantized for display only.
function gpu(canvas,pts,rgb){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,code){
  const sh=gl.createShader(type)
  gl.shaderSource(sh,'#version 300 es\n'+code)
  gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 shader(gl.VERTEX_SHADER,`layout(location=0) in vec3 pt;
 layout(location=1) in vec3 tint;
 out vec3 paint;
 uniform mat3 rot;
 uniform vec2 scale,shift;
 out vec3 view;
 void main(){
  paint=tint;view=rot*pt;
  gl_Position=vec4(view.xy*scale+shift,-view.z*.45,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 in vec3 paint;
 in vec3 view;
 uniform bool useColor;
 out vec4 color;
 void main(){
  vec3 n=normalize(cross(dFdx(view),dFdy(view)));
  float diffuse=max(0.,dot(n,normalize(vec3(-.45,.82,.62))));
  if(useColor)diffuse=max(0.,dot(n,normalize(vec3(-.48,-.34,.86))));
  float spec=pow(max(0.,dot(n,normalize(vec3(-.25,.4,.9)))),24.);
  color=vec4(paint*(.36+.56*diffuse+.12*n.z)+.22*spec,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('3D setup failed')
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 const buf=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,pts,gl.STATIC_DRAW)
 gl.vertexAttribPointer(0,3,gl.SHORT,true,0,0);gl.enableVertexAttribArray(0)
 gl.uniform1i(gl.getUniformLocation(program,'useColor'),rgb?1:0)
 const colors=gl.createBuffer()
 if(rgb){
  gl.bindBuffer(gl.ARRAY_BUFFER,colors)
  gl.bufferData(gl.ARRAY_BUFFER,rgb,gl.STATIC_DRAW)
  gl.vertexAttribPointer(1,3,gl.UNSIGNED_BYTE,true,0,0);gl.enableVertexAttribArray(1)
 }else gl.vertexAttrib3f(1,.79,.83,.86)
 const rot=gl.getUniformLocation(program,'rot'),scale=gl.getUniformLocation(program,'scale')
 return {replace(next,tints){
  pts=next
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,next,gl.DYNAMIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER,colors);gl.bufferData(gl.ARRAY_BUFFER,tints,gl.DYNAMIC_DRAW)
 },draw(m,s,w,h,dx=0,dy=0){
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform2f(gl.getUniformLocation(program,"shift"),2*dx/w,-2*dy/h)
  gl.uniformMatrix3fv(rot,false,m);gl.uniform2f(scale,s/w,s/h)
  gl.drawArrays(gl.TRIANGLES,0,pts.length/3)
 },dispose(){gl.deleteBuffer(buf);gl.deleteBuffer(colors);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}}
}
// Z-buffer fallback for browsers with graphics acceleration disabled.
function software(canvas,pts,rgb){
 const ctx=canvas.getContext('2d')
 return {replace(next,tints){pts=next;rgb=tints},dispose(){},draw(m,s,w,h,dx=0,dy=0){
  const image=ctx.createImageData(w,h),buf=image.data,z=new Float32Array(w*h).fill(-Infinity)
  const v=new Float32Array(9),scale=s/65534
  for(let i=0;i<pts.length;i+=9){
   for(let j=0;j<9;j+=3){
    const a=pts[i+j],b=pts[i+j+1],c=pts[i+j+2]
    v[j]=w/2+dx+scale*(m[0]*a+m[3]*b+m[6]*c)
    v[j+1]=h/2+dy-scale*(m[1]*a+m[4]*b+m[7]*c)
    v[j+2]=scale*(m[2]*a+m[5]*b+m[8]*c)
   }
   const x=v[0],y=v[1],ax=v[3]-x,ay=v[4]-y,az=v[5]-v[2],bx=v[6]-x,by=v[7]-y,bz=v[8]-v[2]
   const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
   if(Math.abs(nz)<.001)continue
   const d=Math.sqrt(nx*nx+ny*ny+nz*nz)*Math.sign(nz)
   const l=rgb?92+115*Math.max(0,(-.48*nx+.34*ny+.86*nz)/d):80+112*Math.max(0,(-.4*nx-.72*ny+.55*nz)/d)+25*nz/d
   const endX=Math.min(w-1,Math.max(x,v[3],v[6])),endY=Math.min(h-1,Math.max(y,v[4],v[7]))
   const startX=Math.max(0,Math.ceil(Math.min(x,v[3],v[6])))
   for(let r=Math.max(0,Math.ceil(Math.min(y,v[4],v[7])));r<=endY;r++)
    for(let k=startX;k<=endX;k++){
     const u=((k-x)*by-(r-y)*bx)/nz,t=((r-y)*ax-(k-x)*ay)/nz
     if(u<0||t<0||u+t>1)continue
     const p=r*w+k,hz=v[2]+u*az+t*bz
     if(hz<=z[p])continue
     z[p]=hz
     if(rgb){
      for(let j=0;j<3;j++)buf[4*p+j]=rgb[i+j]*l/204
     }else{buf[4*p]=l-9;buf[4*p+1]=l;buf[4*p+2]=l+7}
     buf[4*p+3]=255
    }
  }
  ctx.putImageData(image,0,0)
 }}
}
function inspectModel(id){
 const host=document.querySelector('.orbit'),msg=host.querySelector('output')
 let canvas=host.querySelector('canvas'),renderer,observer,animation,disposed=false
 const script=document.createElement('script')
 const clean=()=>{disposed=true;observer?.disconnect();cancelAnimationFrame(animation);renderer?.dispose();script.remove();if(window.MSRpreview===load)delete window.MSRpreview}
 detail.addEventListener('close',clean,{once:true})
 function fail(){msg.textContent='Preview unavailable. Open the STEP download in a CAD application.'}
 async function load(key,base64){
  if(key!==id||disposed)return
  try{
   const raw=atob(base64),bytes=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
   const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
   const pts=new Int16Array(await new Response(stream).arrayBuffer())
   if(disposed)return
   let span=[0,0,0]
   for(let i=0;i<pts.length;i++){if(i>2)pts[i]+=pts[i-3];span[i%3]=Math.max(span[i%3],Math.abs(pts[i]))}
   const axis=span.indexOf(Math.max(...span)),up=span.indexOf(Math.min(...span))
   let yaw,pitch,zoom,drag
   try{renderer=gpu(canvas,pts)}catch{const copy=canvas.cloneNode();canvas.replaceWith(copy);canvas=copy}
   if(!renderer)renderer=software(canvas,pts)
   function render(){
    const ratio=Math.min(devicePixelRatio||1,1.6)
    const w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio)
    if(!w||!h)return
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch)
    const m=[a,b*d,-b*c,0,c,d,b,-a*d,a*c]
    const fit=Math.min(w*.82/(span.reduce((n,t,i)=>n+t*Math.abs(m[i*3]),0)/32767||1),h*.8/(span.reduce((n,t,i)=>n+t*Math.abs(m[i*3+1]),0)/32767||1))
    if(zoom===null)zoom=1
    renderer.draw(m,zoom*Math.min(fit,2.5*Math.max(w,h)),w,h)
    msg.hidden=true
   }
   function update(){cancelAnimationFrame(animation);animation=requestAnimationFrame(render)}
   function reset(){yaw=axis===2?1.30:-.53;pitch=axis===2?.49:up===1?.91:axis===1?.72:.42;zoom=null;update()}
   function magnify(f){zoom=Math.min(18,Math.max(.22,(zoom||1)*f));update()}
   canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)}
   canvas.onlostpointercapture=()=>drag=null
   canvas.onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])*.011;pitch=drag[3]+(e.clientY-drag[1])*.011;update()}}
   canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-Math.sign(e.deltaY)*.13))}
   canvas.onkeydown=e=>{
    const move={ArrowRight:[.15,0],ArrowLeft:[-.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key]
    if(move){e.preventDefault();yaw+=move[0];pitch+=move[1];update()}
   }
   host.querySelector('[data-in]').onclick=()=>magnify(1.25)
   host.querySelector('[data-out]').onclick=()=>magnify(.8)
   host.querySelector('[data-fit]').onclick=reset
   observer=new ResizeObserver(update);observer.observe(canvas);reset()
  }catch(error){fail();console.warn(error)}
 }
 window.MSRpreview=load
 script.onerror=fail;script.src='models/'+id+'.js';document.head.appendChild(script)
}
