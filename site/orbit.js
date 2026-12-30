(async()=>{
const el=$('model'),gl=el.getContext('webgl2',{antialias:true}),[n,groups,packed]=hullData
if(!gl)throw Error("WebGL 2 unavailable")
const bytes=await new Response(new Blob([Uint8Array.from(atob(packed),x=>x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
const program=gl.createProgram()
function shader(type,code){
 const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+code);gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
 gl.attachShader(program,s)
}
shader(gl.VERTEX_SHADER,`
layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in vec3 tint;
uniform vec4 camera,rig,run,leg;
uniform vec3 focus;
uniform highp int id;
out vec3 N,C,P;
out float stripe;
mat3 rot(vec3 a,float t){
 float c=cos(t),s=sin(t);
 return mat3(c)+outerProduct(a,a)*(1.-c)+s*mat3(0.,a.z,-a.y,-a.z,0.,a.x,a.y,-a.x,0.);
}
void main(){
 vec3 v=pos*.0001,z=vec3(0,0,1),pivot=vec3(0); mat3 R=mat3(1.);
 C=tint;stripe=0.;
 if(id==1){pivot=vec3(-.906,0,.628);R=rot(normalize(vec3(.952,0,-.306)),rig.x/.065);}
 if(id==2||id==3){
 if(id==3){vec3 h=vec3(-2.5615,0,-.447);mat3 S=rot(vec3(1,0,0),rig.w);// Preserve the hub and fit the blade sweep below the plate.
 float radius=length(v.yz-h.yz);
 if(radius>.042)v.yz=h.yz+(v.yz-h.yz)*(.042+.55*(radius-.042))/radius;
 v=h+S*(v-h);R=S;}
 pivot=vec3(-2.226,0,.462);R=rot(z,rig.y)*R;
 }
 if(id==4){pivot=vec3(-1,-.69,.294);R=rot(vec3(0,1,0),rig.z);}
 if(id>=5&&id<=12){
 int j=(id-5)%4;
 if(j==1)v.x+=leg.y;
 if(j==2)v.x+=clamp((v.x-.094)/.147327,0.,1.)*leg.z;
 if(j==3){
 v.x+=v.x>.55?leg.y:(v.x>.15?leg.z:0.);
 stripe=(abs(v.y)<.027?v.x+leg.w*rig.x:2.*(.581116+leg.y)-v.x+leg.w*rig.x)+1.;
 }
 R=rot(z,leg.x);v=R*v+vec3(-2.022,.652*leg.w,.356);
 }else v=R*(v-pivot)+pivot;
 if(id==13)v=vec3((gl_VertexID==1?3.:-1.)*150.,(gl_VertexID==2?3.:-1.)*150.,-.055);
 else v.z+=run.w;
 P=v;N=R*norm;
 vec3 right=vec3(-sin(camera.x),cos(camera.x),0);
 vec3 eye=vec3(cos(camera.x)*cos(camera.y),sin(camera.x)*cos(camera.y),sin(camera.y));
 vec3 d=v-focus;
 float w=camera.z-dot(d,eye);
 gl_Position=vec4(2.65*dot(d,right)/camera.w,2.65*dot(d,cross(eye,right)),w*1.00004-.018,w);
}`)
shader(gl.FRAGMENT_SHADER,`
in vec3 N,C,P;
in float stripe;
uniform vec4 run,sea;
uniform highp int id;
out vec4 pixel;
void main(){
 vec3 normal=normalize(N);
 vec3 rgb=C*(.7+.35*abs(dot(normal,normalize(vec3(.35,-.5,1))))+.09*normal.z);
 rgb+=.19*pow(abs(dot(normal,normalize(vec3(-.35,-.16,1)))),28.);
 if(stripe>.1)rgb=mix(rgb,vec3(1),.85*step(.84,fract(stripe*18.)));
 if(id==13){
 vec2 uv=mat2(cos(sea.z),sin(sea.z),-sin(sea.z),cos(sea.z))*P.xy+sea.xy;
 float t=run.x;
 float h=sin(uv.x*4.+uv.y*8.+t+sin(uv.y*4.))+sin(uv.x*13.-uv.y*6.-t*1.4)+.5*sin(uv.y*29.+uv.x*19.+2.*t);
 rgb=mix(vec3(.035,.32,.39),vec3(.24,.63,.68),.48+.14*h)+.3*smoothstep(1.95,2.5,h);
 float x=-P.x*sign(run.y),y=abs(P.y-run.z*x*x*.16);
 float wake=exp(-7.*abs(y-.68-.28*x))+exp(-y*y*1.8)*smoothstep(2.,3.,x);
 rgb=mix(rgb,vec3(.9,.99,1.),clamp(wake*min(1.,abs(run.y)*.48)*smoothstep(-1.,1.,x)*exp(-.16*x)*(.8+h*.18),0.,1.));
 rgb*=1.-.32*exp(-.4*P.x*P.x-P.y*P.y);
 rgb=mix(rgb,vec3(.79,.89,.94),smoothstep(8.,60.,length(P.xy)));
 }
 if(sea.w>1.5){
 if(id==13)rgb=mix(rgb,vec3(.45,.86,.91),.46);
 else{
 float caustic=sin(32.*P.x+run.x*2.+sin(P.y*25.))+sin(P.y*35.-run.x+P.z*12.);
 rgb=mix(rgb*vec3(.66,.95,1.)+.16*smoothstep(1.25,2.,caustic),vec3(.025,.26,.33),.22);
 }
 }else if(sea.w>.5 && id!=13 && P.z<-.055)discard;
 pixel=vec4(rgb,1.);
}`)
gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
for(const [target,data] of [[gl.ARRAY_BUFFER,new Uint8Array(bytes,0,n*12)],[gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(bytes,n*12)]]){
 gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,data,gl.STATIC_DRAW)
}
for(const [i,type,offset] of [[0,gl.SHORT,0],[1,gl.BYTE,6],[2,gl.UNSIGNED_BYTE,9]]){
 gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,type,i!==0,12,offset)
}
const loc=k=>gl.getUniformLocation(program,k),set=(k,...a)=>gl.uniform4f(loc(k),...a)
let az,tilt,dist,x,y,z,water,dive,drag,spin=0,speed=0,heading=0,east=0,north=0,prev=0
const views={Boat:[-.25,0,.16,-2.14,.61,5.6],Stern:[-1.985,0,.36,0,1.19,1.45],Spring:[-1.97,.4,.356,.1,1.1,.53],Helm:[-.94,0,.6,-3,.48,.83],Lever:[-1,-.68,.36,1.35,.52,.68],Prop:[-2.52,0,-.445,-2.59,-.12,.76],Water:[-.6,0,0,-2.76,.48,8]}
function choose(key){
 ;[x,y,z,az,tilt,dist]=views[key];dive=key==='Prop';water=dive||key==='Water';view(true)
 $('mode').textContent=key+' · 3D'
 for(let b of $('angles').children)b.classList.toggle('primary',b.textContent===key)
}
for(let k in views){let b=document.createElement('button');b.textContent=k;b.onclick=()=>choose(k);$('angles').append(b)}
choose('Boat')
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.shiftKey||e.button===2]}
el.oncontextmenu=e=>e.preventDefault()
el.onpointerup=el.onpointercancel=()=>drag=null
el.onpointermove=e=>{
 if(!drag)return
 let dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag[0]+=dx;drag[1]+=dy
 if(drag[2]){let f=dist/el.clientHeight*.75;x+=f*(dx*Math.sin(az)-dy*Math.cos(az)*Math.sin(tilt));y-=f*(dx*Math.cos(az)+dy*Math.sin(az)*Math.sin(tilt));z+=f*dy*Math.cos(tilt)}
 else{az-=dx*.009;tilt=Math.max(-1.55,Math.min(1.55,tilt+dy*.009))}
}
function zoom(d){dist=Math.min(18,Math.max(.13,dist*d))}
el.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))}
$('closer').onclick=()=>zoom(.8);$('farther').onclick=()=>zoom(1.25)
$('reset').addEventListener('click',()=>speed=heading=east=north=spin=0)
function paint(ms){
 requestAnimationFrame(paint)
 let dt=Math.min(.06,(ms-prev)*.001);prev=ms
 if(!el.clientWidth)return
 let w=Math.round(el.clientWidth*Math.min(devicePixelRatio,2)),h=Math.round(el.clientHeight*Math.min(devicePixelRatio,2))
 if(el.width!==w||el.height!==h){el.width=w;el.height=h}
 gl.viewport(0,0,w,h);dive?gl.clearColor(.025,.26,.33,1):gl.clearColor(.79,.89,.94,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 let l=$('lever').value/100,drive=Math.abs(q.gear)>.99?q.gear*(.09+.91*q.th/p.stroke):0
 spin+=dt*drive*19
 if(water){
 speed+=(drive*4-speed)*(1-Math.exp(-dt*.82));heading-=dt*speed*Math.tan(q.a)/2.6
 east+=dt*speed*Math.cos(heading);north+=dt*speed*Math.sin(heading)
 }
 $('voyage').textContent=dive?'Underwater · Shift into forward or reverse to spin the prop':water?'Illustrative • '+(speed*1.944).toFixed(1)+' kn  /  '+((360-heading/rad%360)%360).toFixed(0)+'°  ·  Advance lever to cruise':'Drag to orbit · Shift-drag to pan · Scroll to zoom'
 set('camera',az,dive?Math.min(tilt,Math.asin(Math.min(1,.30/dist))):water?Math.max(.14,tilt):tilt,dist,w/h);gl.uniform3f(loc('focus'),x,dive?y-.335*Math.sin(q.a):y,dive?Math.min(z,-.40):water?Math.max(z,0):z)
 set('rig',q.h,q.a,l*(l<0?32.085636:21.772397)*rad,spin)
 set('run',ms*.001,speed,q.a,water?.023*Math.sin(ms*.002):0);set('sea',east,north,heading,dive?2:water?1:0)
 for(let [id,start,count] of groups){
 if(id===5||id===9){
 let u=id===5?1:-1,X=-.204+.249*Math.cos(q.a)-u*.072*Math.sin(q.a),Y=.249*Math.sin(q.a)+u*(.072*Math.cos(q.a)-.652)
 set('leg',Math.atan2(Y,X)-u*Math.asin(.027/Math.hypot(X,Y)),q[u].l-center,q[u].d*.001,u)
 }
 gl.uniform1i(loc('id'),id);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,start*4)
 }
 if(water){gl.uniform1i(loc('id'),13);gl.drawArrays(gl.TRIANGLES,0,3)}
}
requestAnimationFrame(paint)
})().catch(err=>{view(false);$('voyage').textContent='3D unavailable · '+err.message;console.error(err)})

