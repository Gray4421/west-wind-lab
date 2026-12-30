const atlas=[
 ['Helm','helm',42,50,'Wheel and drum','The helm sits aft of the livewell. Each steering run leaves the drum on a different side, then enters a light floor tube. The remote lever sits along the starboard side.'],
 ['Lower pulley','lower',22,74,'Side-wall mounting','The floor tubes angle outward under the stern cover. Each lower pulley is carried by a spindle on the inner side wall. The cable turns upward here.'],
 ['Cable holder','under',19,26,'Under the cover','The vertical run passes between the holder rollers, then turns inward on a concealed sheave. The mounting details are inferred.'],
 ['Side exit','port',16.7,28,'Round exit in the motor well','Each cable emerges horizontally through the aft end of a vertical wall. The top deck stays solid. The rubber lip and exact opening diameter are estimates.'],
 ['Motor','well',10,50,'Returning cables and springs','Each steering leg wraps around a block attached to the moving crosshead and returns to a spring. The black control housings approach the engine separately along the starboard side.'],
 ['Boat','boat',73,52,'Integrated console and livewell','The padded center lid covers the livewell ahead of the wheel. The forward chair has a hollow pedestal and armrests. The pilot chair sits behind the wheel.']]
atlas.forEach(([name,img,x,y,title,note],i)=>{
 for(const key of ['map','locations']){
 const b=document.createElement('button');b.textContent=(i+1)+(key==='map'?'':'  '+name);b.title=name;b.style.left=x+'%';b.style.top=y+'%'
 b.onclick=()=>{for(const id of ['map','locations'])$(id).querySelectorAll('button').forEach((v,j)=>v.classList.toggle('active',i===j));$('zoom').src='site/'+img+'.png';$('zoom').alt=title;$('notes').innerHTML='<h2>'+title+'</h2><p>'+note+'</p><a target="_blank" href="site/'+img+'.png">Open full render ↗</a>'}
 $(key).append(b)
 }})
$('locations').firstChild.click()
const marine='https://www.angleseymarinesupplies.com/boat-steering-parts-cables.php',guide='https://www.glen-l.com/content/GL_DigitalGuide_23_PQ.pdf#page=38',catalog='https://www.outboardbooks.com/',controls='https://documents.dometic.com/files/93581-dometic-ride-and-handling-2022.pdf?inline=1#page=181'
const parts=[
 ['Wheel and hub','Check shaft taper, key and clearance at the dash.','Trade Marine','https://www.trademarinesupplies.com/boat-steering.php'],
 ['Cable drum helm','Identify the existing shaft angle and drum diameter.','Pulley helms',marine],
 ['Steering cable','Two runs in the diagram. Confirm construction, diameter, length and compatible terminations.','Coated cable',marine],
 ['Floor conduits','Two angled guides. Exact factory profile unknown. Diagram reference only.','Routing guide',guide],
 ['Conduit saddles','Support hardware only. Keep separate from cable terminations.','Clamp examples','https://www.westmarine.com/seafit-stainless-steel-cable-clamps-10-pack-P022320899.html'],
 ['Lower side pulleys','Two modeled. Verify spindle geometry and side-wall attachment.','Pulley catalog',marine],
 ['Under-cover roller holders','Two inferred assemblies. No confirmed replacement.','Layout reference',guide],
 ['Upper turning pulleys','Two concealed blocks beneath the cover. Check groove and alignment.','Pulley examples','https://shopwms.com/pack-of-2-tiller-rope-pulleys-for-boats-use-with-tiller-rope-style-steering/'],
 ['Round exit liners','Measure existing bores and wall thickness. Factory liner type unknown.','Steering catalog',marine],
 ['Motor blocks and crosshead','Two moving sheaves and one steering arm. Engine-specific attachment required.','Connector catalog',marine],
 ['Return springs','Two shown. Measure free length, installed length and rate. Simulator defaults are assumptions.','Tension springs',marine],
 ['Tiller rope clamps','Confirm compatibility with the actual cable and termination design.','Clamp examples','https://shopwms.com/pack-of-2-tiller-rope-clamps-for-boats-use-with-tiller-rope-style-steering/'],
 ['Axles and fasteners','Load rating, backing and corrosion compatibility need physical review.','Fastener guide','https://www.westmarine.com/west-advisor/Marine-Fasteners.html'],
 ['Side remote lever','Example single-lever control. Check shift action and engine compatibility.','Dometic','https://www.dometic.com/en-us/product/dometic-side-mount-control-9130001171?v=9130001169'],
 ['Throttle cable','Starboard side to motor. Confirm stroke, direction and fitting type.','Cable guide',controls],
 ['Shift cable','Runs alongside throttle. Confirm engine family and travel.','Cable guide',controls],
 ['Motor ends and linkage','Find the motor model and serial number first. Archive covers selected manufacturers.','Manual lookup',catalog]]
function list(id,items){
 $(id).replaceChildren()
 for(const [name,desc,link,url] of items){
 const el=document.createElement('div');el.className='entry';el.innerHTML='<b>'+name+'</b><span>'+desc+'</span><a rel="noopener noreferrer" target="_blank" href="'+url+'">'+link+' ↗</a>';$(id).append(el)
 }
 if(!items.length)$(id).textContent='No matching components.'
}
$('search').oninput=()=>list('parts',parts.filter(row=>row.join(' ').toLowerCase().includes($('search').value.toLowerCase())))
$('search').oninput()
$('partsCSV').onclick=()=>download('parts.csv',[['Assembly','Fitment check','Reference','URL'],...parts].map(r=>r.map(v=>JSON.stringify(v)).join(',')).join('\n'))
list('files',[
 ['baseline.csv','Combined browser sweep with Blender angle differences.','Results','site/baseline.csv'],
 ['dynamics.js','Steering solver and illustrative remote linkage.','Source','site/dynamics.js'],
 ['record.js','Frame number, motor angle and lever angle sampled in Blender.','Track','site/record.js'],
 ['orbit.js','Interactive model and water simulation.','Source','site/orbit.js']])
