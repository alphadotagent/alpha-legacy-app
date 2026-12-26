const root=document.querySelector('#content'),alerta=document.querySelector('#alerta')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fragment=location.hash.slice(1),token=fragment.split('/').at(-1)
const date=d=>new Date(d+'T12:00:00Z').toLocaleDateString('es-CL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const link=t=>location.origin+'/perfil.html#'+t
window.onhashchange=()=>location.reload()
async function call(action,data={}){
 const r=await fetch('/api/perfil',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,token,...data})})
 const s=await r.json();if(!r.ok)throw Error(s.error);return s
}
function problem(e){alerta.textContent=e.message;window.scrollTo(0,0)}
function entry(x,edit=false,selected=[]){
 const badge=x.badge?'<span class="tag">✦ '+esc(x.badge)+'</span>':''
 const verify=x.link?.startsWith('https://micelio-alpha-docere.vercel.app/#')?'<a href="'+esc(x.link)+'" target="_blank" rel="noopener noreferrer">Verificar constancia ↗</a>':''
 return `<article><div><small>${date(x.date)}</small>${edit?'<label><input type="checkbox" name="item" value="'+esc(x.id)+'" '+(selected.includes(x.id)?'checked':'')+'> Incluir</label>':''}</div>
 <div>${edit?'<b>'+esc(x.name)+'</b>':''}<h2>${esc(x.title)}</h2><b>${esc(x.role||x.space)}</b><p>${esc(x.work||x.place)}</p>${badge} ${verify}</div></article>`
}
function share(text,url){
 return '<b>'+text+'</b><textarea readonly rows="3" aria-label="'+text+'">'+esc(url)+'</textarea><button type="button" class="copy">Copiar enlace</button>'
}
root.addEventListener('click',async e=>{
 if(!e.target.matches('.copy'))return
 const field=e.target.previousElementSibling
 try{await navigator.clipboard.writeText(field.value);e.target.textContent='Copiado'}catch{field.select()}
})
function remove(){
 document.querySelector('#remove').onclick=async()=>{
  if(!confirm('¿Cerrar el perfil público y los accesos privados? Las constancias individuales se mantienen.'))return
  try{await call('remove');root.textContent='Perfil retirado. Tu enlace público dejó de funcionar.';alerta.textContent=''}catch(e){problem(e)}
 }
}
function edit(s){
 const url=link(s.publicId)
 root.innerHTML=`<small>ACCESO PRIVADO · HASTA ${new Date(s.until).toLocaleString('es-CL')}</small><h1>Elige tus aportes</h1>
 <p>Guarda este enlace privado solo para ti. Si algún registro pertenece a otra persona, solicita la corrección a quien te invitó.</p>
 ${s.publicId?'<aside>'+share('Perfil público',url)+'<a class="btn" target="_blank" rel="noopener" href="'+url+'">Ver diploma</a>'+(s.cancel?'<hr>'+share('Guarda ahora tu enlace privado de retiro',link('retirar/'+s.cancel))+'<p>Se muestra una sola vez y funciona después de las 48 horas. No lo compartas.</p>':'')+'</aside>':''}
 <form>${s.items.map(x=>entry(x,true,s.selected)).join('')}
 <aside><label><input type="checkbox" required> Autorizo a Alpha Docere a mostrar mi nombre, eventos elegidos, fechas, roles, aportes, medallas y constancias a cualquiera que tenga el enlace, hasta que retire el perfil.</label>
 <p>El enlace se puede reenviar. Retirarlo no elimina copias descargadas ni revoca constancias individuales. También puedes solicitar el retiro al equipo que te invitó.</p>
 <button>${s.publicId?'Reemplazar enlace y selección':'Publicar selección'}</button></aside></form>
 <button id="remove" class="warn">Cerrar acceso y retirar perfil</button>`
 remove()
 root.querySelector('form').onsubmit=async e=>{
  e.preventDefault();const form=e.target,ids=new FormData(form).getAll('item')
  if(!ids.length)return problem(Error('Selecciona al menos un aporte.'))
  form.querySelector('button').disabled=true
  try{edit(await call('publish',{ids,consent:true}));alerta.textContent='';window.scrollTo(0,0)}catch(err){problem(err)}finally{form.querySelector('button').disabled=false}
 }
}
function diploma(s,demo=false){
 const items=s.items,skills=[...new Set(items.map(i=>i.badge).filter(Boolean))]
 root.innerHTML=`<small>ALPHA DOCERE　/　DIPLOMA CONSOLIDADO</small>
 <h1>${esc(items[0].name)}</h1>
 ${demo?'<aside>Ejemplo ficticio · Sin validez. Estos aportes y medallas son ilustrativos.</aside>':''}
 <p>Reconocimiento por ${items.length} ${items.length===1?'aporte':'aportes'} en actividades de Alpha Docere.</p>
 <div class="tools"><button id="print">Imprimir o guardar PDF</button> <button class="copyProfile">Copiar enlace</button></div>
 <aside><small>${skills.length?'COMPETENCIAS RECONOCIDAS':'TRAYECTORIA'}</small><br>${skills.map(b=>'<span class="tag">✦ '+esc(b)+'</span>').join('')||'Participación en actividades'}</aside>
 ${items.map(i=>entry(i)).join('')}
 <footer>${s.qr?'<img alt="QR del perfil vigente" src="'+esc(s.qr)+'">':''}<div><b>Alpha Legacy · Piloto</b><br>Resumen de participaciones. Comprueba cada constancia en Micelio. Las medallas son reconocimientos del equipo, sin certificación académica.</div></footer>`
 document.querySelector('#print').onclick=()=>window.print()
 root.querySelector('.copyProfile').onclick=async e=>{try{await navigator.clipboard.writeText(location.href);e.target.textContent='Copiado'}catch{prompt('Copia el enlace',location.href)}}
}
async function start(){
 if(fragment==='ejemplo')return diploma({items:[
 {name:'Antonia Demo',title:'Recreo con Jaibot · Colegio Cervantes',date:'2026-12-23',role:'Mediación',work:'Guio el baile con Jaibot durante el recreo.',badge:'Mediación'},
 {title:'Registro en Trama · Paseo Bulnes',date:'2026-12-22',role:'Vinculación',work:'Presentó la guía a los puestos de la feria.',badge:'Vinculación'}]},true)
 if(!fragment){
  const {events}=await call('institution')
  const places=new Set(events.map(e=>e.place).filter(Boolean)),years=new Set(events.map(e=>e.date.slice(0,4)))
  root.innerHTML=`<small>MEMORIA INSTITUCIONAL</small><h1>Alpha Docere</h1>
  <p>Conectamos comunidades educativas, emprendimientos y espacios de innovación a través de actividades en terreno.</p>
  <aside><h2>${events.length} actividades publicadas</h2><p>${places.size} lugares · ${years.size} años con registros</p>${[...new Set(events.map(e=>e.space).filter(Boolean))].map(t=>'<span class="tag">'+esc(t)+'</span>').join('')}</aside>
  ${events.map(e=>entry(e)).join('')||'<p>Las actividades aparecerán aquí cuando el equipo autorice su publicación.</p>'}
  <a class="btn" href="#ejemplo">Explorar una trayectoria de ejemplo</a>`
  return
 }
 if(fragment.startsWith('retirar/')){
  root.innerHTML='<h1>Retirar mi perfil</h1><p>Se desactivará el enlace público de esta selección.</p><button id="remove" class="warn">Retirar perfil</button>';remove();return
 }
 if(fragment.startsWith('editar/'))return edit(await call('review'))
 diploma(await call('view'))
}
start().catch(e=>{root.replaceChildren();problem(e)})
