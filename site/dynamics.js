// SI internally. Geometry and friction model from Side Exits / HelmLab.py.
const rad=Math.PI/180,defaults={rate:1800,pre:16,drag:4,I:1.6,damp:9,stroke:60,delay:0.16}
function span(a,u){
 let c=Math.cos(a),s=Math.sin(a),x=-.204+.249*c-u*.072*s,y=.249*s+u*(.072*c-.652),L=Math.sqrt(x*x+y*y-.027**2)
 return [L,2*(x*(-.249*s-u*.072*c)+y*(.249*c-u*.072*s))/L]
}
const center=span(0,1)[0]
function start(){return {a:0,w:0,h:0,th:0,gear:0,first:null}}
function step(q,dt,wheel,lever,p){
 const target=.065*wheel*rad,n=Math.floor(dt*960)+1,t=dt/n
 function forces(){
 q.torque=0
 for(const u of [1,-1]){
 const [l,g]=span(q.a,u),d=2*(l-center)+u*q.h,f=p.rate*Math.max(0,p.pre/1000+d)
 q.torque-=f*g;q[u]={d:Math.max(-p.pre,d*1000),f,l}
 }}
 for(let j=0;j<n;j++){
 q.h+=Math.max(-.24*t,Math.min(.24*t,(target-q.h)/(n-j)))
 forces()
 if(q.w===0&&Math.abs(q.torque)<=p.drag)continue
 if(!q.first)q.first=[q.h/.065/rad,q[1].d,q[-1].d]
 const net=q.torque-p.damp*q.w,v=q.w+(net-p.drag*.78*Math.sign(q.w||net))*t/p.I
 q.w=v*q.w<0?0:v;q.a+=q.w*t
 if(Math.abs(q.a)>.316){q.a=Math.sign(q.a)*.316;q.w=0}
 }
 forces()
 // Conceptual single-lever linkage with a staged shift, then first-order throttle response.
 const shift=Math.sign(lever)*Math.min(1,Math.abs(lever)/.25)
 const travel=p.stroke*Math.max(0,(Math.abs(lever)-.25)/.75)
 q.gear+=Math.max(-dt*5,Math.min(dt*5,shift-q.gear))
 q.th+=((Math.abs(shift-q.gear)<.01?travel:0)-q.th)*(1-Math.exp(-dt/p.delay))
 return q
}
function cycle(p){
 const q=start()
 return reference.map(([frame,angle,deg])=>{
 const input=frame<=120?84*Math.sin((frame-1)*Math.PI/60)**3:0
 const lever=Math.max(-1,Math.min(1,deg/(deg<0?32.085636:21.772397)))
 step(q,1/24,input,lever,p)
 return {frame,wheel:input,motor:q.a/rad,port:q[1].d,starboard:q[-1].d,portN:q[1].f,starboardN:q[-1].f,leverDeg:deg,shift:q.gear,throttleMM:q.th,error:Math.abs(q.a/rad-angle),first:q.first}
 })
}
function csv(rows){
 const keys=['frame','wheel','motor','port','starboard','portN','starboardN','leverDeg','shift','throttleMM','error']
 return ['frame,wheel_deg,motor_deg,port_change_mm,starboard_change_mm,port_N,starboard_N,lever_deg,shift_fraction,throttle_mm,abs_motor_error_vs_blender_deg',...rows.map(r=>keys.map(k=>r[k].toFixed(6)).join(','))].join('\n')
}
