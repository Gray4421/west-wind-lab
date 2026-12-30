const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
const p={...defaults},q0=()=>step(start(),0,0,0,p)
let q=q0(),rows,frame=-1,clock=0,last=0
const fmt=(v,n=1)=>v.toFixed(n),pos=v=>v>0?'+'+fmt(v):fmt(v)
function download(n,data){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/csv'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function show(n){
 document.querySelectorAll('section').forEach((el,i)=>el.hidden=i!==n)
 document.querySelectorAll('nav button').forEach((el,i)=>el.classList.toggle('active',i===n))
}
document.querySelectorAll('nav button').forEach((el,i)=>el.onclick=()=>show(i))
const color=['#52caff','#ffbd50','#42e3ae','#ff8881'],light='#d1e1e6',ink='#102934'
function line(points,col,width=2){
 g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.strokeStyle=col;g.lineWidth=width;g.stroke()
}
function rect(x,y,w,h,r,c,edge){
 g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=1.5;g.stroke()}
}
function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function label(t,x,y,c=light,size=12){g.fillStyle=c;g.font='600 '+size+'px Segoe UI, Arial';g.fillText(t,x,y)}
function sheave(x,y,c){dot(x,y,10,light);dot(x,y,7,'#345564');dot(x,y,3,c)}
function draw(){
 g.setTransform(2,0,0,2,0,0);g.lineJoin='round';g.lineCap='round';g.fillStyle=ink;g.fillRect(0,0,800,450)
 for(let i=0;i<800;i+=22)for(let j=0;j<450;j+=22)dot(i,j,.85,'#244552')
 label('STERN',22,26,'#92acb7');label('HELM',735,26,'#92acb7')
 rect(204,44,552,361,35,'#142f3b','#42616c')
 rect(195,71,17,305,6,'#41606b');rect(218,94,105,258,10,'#0c232e','#3b5663')
 const a=q.a,s=Math.sin(a),c=Math.cos(a),h=q.h*460
 g.save();g.translate(165,223);g.rotate(-a)
 rect(-125,-58,127,116,29,'#476472','#9cbac6')
 rect(-116,-49,102,98,22,'#233f50','#688696')
 rect(-95,-48,6,96,2,'#eb8470');rect(-85,-48,2,96,1,light)
 line([[0,0],[106,0]],'#a1b5bd',13);dot(0,0,14,'#c5d6da');dot(0,0,7,'#253944')
 g.restore()
 const pins=[1,-1].map(u=>[165+106*c-27*u*s,223-106*s-27*u*c])
 line(pins,light,10)
 for(const u of [1,-1]){
 const col=color[u>0?0:1],y=223-u*143,Y=223-u*82,[x,z]=pins[u>0?0:1],d=q[u]
 line([[672,223-u*28],[636,Y],[571,Y],[357,y],[276,y]],col,3.3)
 line([[571,Y],[357,y]],'#607d87',18);line([[571,Y],[357,y]],'#213f4d',13)
 line([[571,Y],[357,y]],col,3);const f=.46-u*h/250
 dot(571-214*f,Y+(y-Y)*f,6,'white')

 // Return is parallel to the outgoing tangent, one pulley diameter forward.
 const vx=x-276,vy=z-y,L=Math.hypot(vx,vy),angle=Math.atan2(vy,vx)
 const t=angle+u*Math.asin(10/L),dx=Math.cos(t),dy=Math.sin(t)
 const nx=u*dy,ny=-u*dx,spanPx=Math.sqrt(L*L-100)
 const at=(l,w=20)=>[276+dx*l+nx*w,y+dy*l+ny*w]
 const root=18,tip=root+Math.max(12,Math.min(spanPx-root-5,31+d.d*1.5))
 line([[276,y],at(spanPx,0)],col,3)
 line([at(spanPx),at(tip)],col,2.7)
 line([at(0),at(root)],light,3)
 dot(...at(0),5,light)
 line(Array.from({length:19},(_,i)=>at(root+(tip-root)*i/18,20+(i===0||i===18?0:i%2?5:-5))),d.f?col:'#899fa6',2.3)
 for(const l of [root,tip]){dot(...at(l),3.6,light);dot(...at(l),1.7,ink)}
 sheave(x,z,col);sheave(276,y,col);sheave(357,y,col)
 // Continuous half wrap from the feed tangent to the return tangent.
 const wrap=Array.from({length:33},(_,i)=>{
  const arc=Math.PI*i/32
  return at(spanPx+10*Math.sin(arc),10-10*Math.cos(arc))
 })
 line(wrap,col,3)
 const travel=spanPx-tip
 dot(...at(tip+travel*.5),3.3,light)
 label((u===1?'PORT  ':'STBD  ')+pos(d.d)+' mm',379,y-10,col,13)
 }
 rect(650,185,58,76,9,'#385765','#8aa2aa')
 g.save();g.translate(679,223);g.rotate(q.h/.065)
 for(let i=0;i<3;i++){line([[0,0],[0,-53]],'#f8e3be',6);g.rotate(2*Math.PI/3)}
 g.beginPath();g.arc(0,0,54,0,Math.PI*2);g.strokeStyle='#f5d6a0';g.lineWidth=6;g.stroke();dot(0,0,12,light);dot(0,-54,5,'#e68c52');g.restore()
 for(let j=0;j<2;j++){
 const pts=[[526,363+j*10],[392,386+j*9],[247,386+j*9],[214,315+j*13],[134,275+j*10]]
 line(pts,color[2+j],3)
 dot(430+(j?q.gear*29:q.th/p.stroke*60),386+j*9-23*(38+(j?q.gear*29:q.th/p.stroke*60))/134,5,'white')
 }
 rect(514,347,91,41,10,'#496974','#88aab8')
 let t=+$('lever').value*.009
 const X=558+Math.sin(t)*53,Y=367-Math.cos(t)*53
 line([[558,367],[X,Y]],light,6);dot(X,Y,9,'#efab6b');dot(558,367,7,ink)
 label('REMOTE',617,372);label('MOTOR',92,134);label(pos(a/rad)+'°',82,229,'white',21)
 label('FLOOR TUBES',427,213,'#829fab');label('SIDE EXITS',215,50,'#9cbcc5');label('RETURN SPRINGS',335,228,'#9cbcc5',11)
 label('TOP VIEW   /   SCHEMATIC',22,431,'#8ca8b5',11)
 label('Wheel   '+pos(q.h/.065/rad)+'°',634,307,'#e7d8bd',14)
}
function meters(el,list){$(el).innerHTML=list.map(([a,b])=>'<div>'+a+'<b>'+b+'</b></div>').join('')}
function update(){
 draw()
 $('wa').textContent=fmt(+$('wheel').value)+'°'
 $('la').textContent=Math.abs($('lever').value)+'% '+(+$('lever').value>0?'F':+$('lever').value<0?'R':'N')
 meters('readings',[['Motor angle',pos(q.a/rad)+'°'],['Port stretch',pos(q[1].d)+' mm'],['Stbd stretch',pos(q[-1].d)+' mm'],['Throttle travel',fmt(q.th)+' mm']])
 meters('telemetry',[['Port tension',fmt(q[1].f)+' N'],['Starboard tension',fmt(q[-1].f)+' N'],['Cable torque',pos(q.torque)+' Nm'],['Shift command',Math.abs(q.gear)>.99?q.gear>0?'Forward':'Reverse':Math.abs(q.gear)<.001?'Neutral':'In transit'],['First motion',q.first?fmt(q.first[0],2)+'° wheel':'Waiting'],['First loaded stretch',q.first?fmt(Math.max(q.first[1],q.first[2]),2)+' mm':'—']])
}
function report(){
 rows=cycle(p);const first=rows.find(r=>r.first)?.first
 meters('summary',[['Sweep length','145 frames'],['First motion',first?fmt(first[0],2)+'°':'None'],['Peak motor angle',fmt(Math.max(...rows.map(r=>Math.abs(r.motor))),2)+'°'],['Peak throttle',fmt(Math.max(...rows.map(r=>r.throttleMM)))+' mm']])
 $('summary').insertAdjacentHTML('beforeend','<p style="grid-column:1/-1;margin-bottom:0">Full sweep at 24 fps with current settings. Peak steering difference from Blender: '+Math.max(...rows.map(r=>r.error)).toFixed(6)+'°. Throttle uses an assumed stroke and response time.</p>')
}
function stop(msg='Manual'){frame=-1;$('run').textContent='▶  Run sweep';$('status').textContent=msg}
function reset(){stop();$('wheel').value=$('lever').value=0;q=q0();update()}
function live(){stop()}
function view(model){if($("voyage"))$("voyage").hidden=!model;canvas.hidden=model;$('model').hidden=!model;$('switch').textContent=model?'Show schematic':'View 3D';$('mode').textContent=model?'Live 3D':'Live schematic'}
$('switch').onclick=()=>view(!canvas.hidden)
$('wheel').oninput=$('lever').oninput=live
$('center').onclick=()=>{live();$('wheel').value=0}
$('idle').onclick=()=>{live();$('lever').value=0}
$('reset').onclick=reset
$('run').onclick=()=>{if(frame>=0){stop();return}reset();frame=0;clock=0;$('run').textContent='■  Stop'}
$('export').onclick=()=>download('west-wind-sweep.csv',csv(rows))
function tick(now){
 const dt=Math.min(.1,(now-last)/1000);if(dt<.03){requestAnimationFrame(tick);return}last=now
 if(frame>=0){
 clock+=dt
 while(clock>=1/24&&frame>=0){
 clock-=1/24;const r=rows[frame++],l=r.leverDeg/(r.leverDeg<0?32.085636:21.772397)
 $('wheel').value=r.wheel;$('lever').value=l*100
 step(q,1/24,r.wheel,l,p);$('status').textContent=frame+' / 145'
 if(frame===145)stop('Complete')
 }
 }else if($('status').textContent!=='Complete')step(q,dt,+$('wheel').value,$('lever').value/100,p)
 if(!document.querySelector('section').hidden)update()
 requestAnimationFrame(tick)
}
function inputs(){
 $('tune').replaceChildren()
 for(let [key,name,min,max,inc] of [['rate','Spring N/m',100,8000,100],['pre','Preload mm',0,60,1],['drag','Friction Nm',0,30,.5],['I','Inertia kg·m²',.2,10,.1],['damp','Damping Nm·s/rad',0,50,1],['stroke','Throttle stroke mm',10,100,1],['delay','Lag s',.02,1,.01]]){
 let el=document.createElement('label');el.innerHTML=name+'<output>'+p[key]+'</output><input type=range min='+min+' max='+max+' step='+inc+' value='+p[key]+'>'
 el.lastChild.oninput=e=>{p[key]=+e.target.value;el.querySelector('output').textContent=p[key];reset();report()};$('tune').append(el)
 }}
$('factory').onclick=()=>{Object.assign(p,defaults);inputs();reset();report()}
inputs();report();reset();requestAnimationFrame(tick)






