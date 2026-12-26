function refreshPanel(){
 const panel=$('panel'),picker=$('eventPick'),selected=picker.value
 const calendar=state.events.slice().sort((a,b)=>b.date.localeCompare(a.date))
 const options=()=>calendar.map(e=>new Option(e.title+' · '+e.date,e.id))
 picker.replaceChildren(new Option('Usar un evento existente…',''),...options())
 picker.value=selected
 picker.onchange=()=>{
  const e=calendar.find(x=>x.id===picker.value)
  if(e){$('add').elements.title.value=e.title;$('add').elements.date.value=e.date}
 }
 $('roleChoices').replaceChildren(...(state.directory?.roles||[]).filter(x=>!x.archived).map(x=>new Option(x.group,x.name)))
 for(const b of $('nav').children){
  b.hidden=(['catalog','companies','team'].includes(b.dataset.page)&&!state.admin)||(['catalog','companies'].includes(b.dataset.page)&&!state.directory)
  b.onclick=()=>{if(typeof directoryUI!=='undefined'){directoryUI.query='';directoryUI.archived=false};showPage(b.dataset.page)}
  b.setAttribute('aria-pressed',b.dataset.page===page)
 }
 panel.hidden=page==='home';$('columns').hidden=!panel.hidden;panel.replaceChildren()
 if(panel.hidden)return
 if(['catalog','companies'].includes(page)&&state.admin&&state.directory)return drawDirectory(panel,calendar)
 if(page==='team'&&state.admin){
  panel.innerHTML='<form><h2>Dar acceso</h2><label>Nombre del operador<input required maxlength=60></label><p>Puede leer todas las fichas, registrar, editar pendientes y preparar entregas. La administración conserva emisión, revisión e invitaciones.</p><button>Crear clave individual</button></form><div></div>'
  panel.firstChild.onsubmit=async e=>{e.preventDefault();if(await load({action:'team',name:e.target.querySelector('input').value}))showSecret('Clave personal',state.issuedKey)}
  for(const u of state.staff){
   const a=document.createElement('article');a.innerHTML='<b>'+esc(u.name)+'</b> '+(u.disabled?'Desactivado':'<button>Desactivar</button>')
   if(!u.disabled)a.lastChild.onclick=()=>{if(confirm('¿Retirar el acceso?'))load({action:'disable',id:u.id})}
   panel.lastChild.append(a)
  }
 }else if(page==='people'){
  panel.innerHTML=`<div><h2>Trayectorias</h2>
  <p>Busca a una persona o explora quiénes volvieron a colaborar. Abre «Vincular o reconocer este aporte» para reunir registros anteriores. Comprueba la identidad antes de moverlos.</p>
  <input type="search" aria-label="Buscar trayectoria" placeholder="Nombre, rol, evento o lugar">
  <select aria-label="Filtrar trayectorias"><option value="">Todas las personas</option><option value="repeat">En varios eventos</option><option value="pending">Con registros pendientes</option><option value="issued">Con constancia emitida</option></select>
  <button id="example">Ver ejemplo de Antonia</button><p id="total" aria-live="polite"></p></div><div id="paths"></div>`
  const groups=new Map(), events=new Map(calendar.map(e=>[e.id,e]))
  for(const x of rows.slice().sort((a,b)=>b.date.localeCompare(a.date))){
   if(!groups.has(x.personKey))groups.set(x.personKey,[])
   groups.get(x.personKey).push(x)
  }
  const query=panel.querySelector('input'),filter=panel.querySelector('select')
  const normalize=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  const count=list=>new Set(list.map(x=>x.event)).size
  const ordered=[...groups.values()].sort((a,b)=>count(b)-count(a))
  function card(list,demo=false){
   const x=list[0],a=document.createElement('article')
   a.className='trajectory'
   const total=count(list),issued=list.filter(i=>i.link).length
   a.innerHTML=(demo?'<b>Ejemplo interactivo · Sin guardar</b><p>Persona y aportes ficticios. Los estados ilustran el proceso.</p>':'')+
   '<h2>'+esc(x.name)+'</h2><small>'+(demo?'Delegación de ejemplo':'Ficha '+esc(x.personKey.slice(0,8)))+'</small>'+
   '<p class="summary">'+total+(total===1?' evento':' eventos')+' · '+list.filter(i=>i.status==='Pendiente').length+' pendientes · '+issued+' emitidas</p>'
   for(const i of list){
    const e=events.get(i.event),step=document.createElement('section')
    const when=new Date(i.date+'T12:00:00Z').toLocaleDateString('es-CL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
    step.innerHTML='<small>'+esc(when)+' · '+esc(i.status)+'</small><h3>'+esc(i.title)+'</h3>'+
     (e?.place?'<small>'+esc(e.place)+'</small>':'')+'<p><b>'+esc(i.role)+'</b><br>'+esc(i.work)+'</p>'+
     (i.response?.decision?'<p>Respuesta externa · '+esc(i.response.decision)+'</p>':'')
    if(i.link?.startsWith('https://micelio-alpha-docere.vercel.app/#')){
     const link=document.createElement('a')
     link.href=i.link;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Comprobar constancia en Micelio ↗';step.append(link)
    }
    if(i.badge)step.insertAdjacentHTML('beforeend','<strong>✦ '+esc(i.badge)+'</strong>')
    if(!demo&&state.admin&&state.badges)manageStep(step,i,groups)
    a.append(step)
   }
   if(!demo){
    const add=document.createElement('button')
    add.textContent='Sumar participación'
    add.onclick=()=>{
     showPage('home');clearPerson();personKey=x.personKey
     const f=$('add');f.reset();picker.value='';ref=crypto.randomUUID()
     for(const k of ['name','role','email','phone','institution'])f.elements.namedItem(k).value=x.internal[k]||x[k]||''
     $('linked').innerHTML='Misma trayectoria · '+esc(x.name)+' <button type=button>Desvincular</button>'
     $('linked').lastChild.onclick=clearPerson;f.scrollIntoView()
    }
    a.append(add)
    if(state.admin&&state.profiles)manageProfile(a,list)
   }
   $('paths').append(a)
  }
  function draw(){
   $('example').textContent='Ver ejemplo de Antonia'
   $('paths').replaceChildren()
   const matches=ordered.filter(list=>{
    const ok=!filter.value||(filter.value==='repeat'?count(list)>1:filter.value==='issued'?list.some(i=>i.link):list.some(i=>i.status==='Pendiente'))
    return ok&&list.some(i=>normalize([i.name,i.title,i.role,i.group,events.get(i.event)?.place,i.personKey].join(' ')).includes(normalize(query.value.trim())))
   })
   $('total').textContent=matches.length?matches.length+' de '+groups.size+' personas':'Sin coincidencias. Prueba otro nombre o cambia el filtro.'
   matches.forEach(list=>card(list))
  }
  query.oninput=filter.onchange=draw
  $('example').onclick=()=>{
   if($('example').textContent==='Volver a las fichas')return draw()
   $('paths').replaceChildren();$('total').textContent='Vista de práctica'
   $('example').textContent='Volver a las fichas'
   card([
    {event:2,name:'Antonia Demo',title:'Recreo con Jaibot · Colegio Cervantes',date:'2026-12-23',role:'Mediación',work:'Guio el baile con Jaibot durante el recreo.',status:'Pendiente'},
    {event:1,title:'Registro en Trama · Paseo Bulnes',date:'2026-12-22',role:'Vinculación',work:'Presentó la guía a los puestos y recogió sus consultas.',status:'Confirmada'}
   ],true)
  }
  draw()
 }else if(page==='events'){
  panel.innerHTML=`<div><form id=newEvent><h2>Crear evento</h2><p>Las actividades comienzan ocultas. Administración puede publicarlas en el perfil institucional desde la ficha del evento.</p><label>Nombre<input name=title maxlength=90 required></label><label>Fecha<input type=date name=date required></label><label>Espacio<select name=space>${['Universidad','Colegio','Hub de innovación','Centro cultural','Junta de vecinos','Feria','Otro'].map(v=>'<option>'+v+'</option>').join('')}</select></label><label>Lugar<input name=place maxlength=80></label><button>Guardar evento</button></form>
  <article><h2>Importar Excel</h2><button id=sample>Descargar plantilla</button><select id=target aria-label="Destino"></select><input id=file type=file accept=".xlsx"><div id=preview></div><button hidden id=commit>Confirmar importación</button></article></div><div id=calendar></div>`
  $('newEvent').onsubmit=e=>{e.preventDefault();load({action:'event',...Object.fromEntries(new FormData(e.target))})}
  $('target').replaceChildren(new Option('Seleccionar evento…',''),...options())
  excelSetup()
  for(const e of calendar){
   const list=rows.filter(x=>x.event===e.id),a=document.createElement('article')
   a.innerHTML='<small>'+esc(e.date+' · '+e.space)+'</small><h2>'+esc(e.title)+'</h2>'+esc(e.place)+'<p>'+list.length+' en nómina · '+list.filter(x=>x.link).length+' emitidas</p><ul>'+list.map(x=>'<li>'+esc(x.name+' · '+x.role+' · '+x.status)+'</li>').join('')+'</ul><button>Agregar participante</button>'
   a.lastChild.onclick=()=>{showPage('home');clearPerson();$('add').reset();picker.value=e.id;picker.onchange();$('add').scrollIntoView()}
   eventVisibility(a,e)
   $('calendar').append(a)
  }
 }
}
function excelSetup(){
 const fields=['name','role','work','group','institution','email','phone']
 const names=['Nombre','Rol','Aporte','Generación','Institución','Correo','WhatsApp']
 const preview=$('preview'),commit=$('commit'),file=$('file'),target=$('target')
 let batch=[]
 $('sample').onclick=async()=>{
  const wb=new ExcelJS.Workbook(),s=wb.addWorksheet('Participantes')
  s.columns=names.map(header=>({header,width:26}));s.getRow(1).font={bold:true};s.getColumn(7).numFmt='@'
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()]));a.download='Nomina-Legacy.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 target.onchange=()=>{commit.hidden=true;preview.textContent='';file.value=''}
 file.onchange=async()=>{
  commit.hidden=true;batch=[];const f=file.files[0];if(!f)return
  if(!target.value||f.size>1000000){preview.textContent='Selecciona el evento y un archivo de hasta 1 MB.';file.value='';return}
  file.disabled=target.disabled=true
  try{
   const wb=new ExcelJS.Workbook();await wb.xlsx.load(await f.arrayBuffer())
   const s=wb.worksheets[0]
   if(!s||s.rowCount>101||names.some((v,i)=>s.getRow(1).getCell(i+1).text!==v))throw Error('Usa la plantilla y hasta 100 filas.')
   const seen=new Set(rows.filter(x=>x.event===target.value).map(x=>x.name.toLowerCase()))
   s.eachRow((row,n)=>{
    if(n===1)return
    const obj={ref:crypto.randomUUID()}
    fields.forEach((key,i)=>{const c=row.getCell(i+1);if(c.formula)throw Error('Quita las fórmulas de la fila '+n);obj[key]=c.text.trim()})
    if(!obj.name||!obj.role||!obj.work||seen.has(obj.name.toLowerCase()))throw Error('Fila '+n+' incompleta o repetida. Revisa nombre, rol y aporte.')
    seen.add(obj.name.toLowerCase());batch.push(obj)
   })
   preview.innerHTML='<b>'+batch.length+' registros pendientes</b>'+batch.map(x=>'<p>'+esc(x.name+' · '+x.role+' · '+x.work)+'</p>').join('')
   commit.hidden=!batch.length
  }catch(e){preview.textContent=e.message;file.value=''}finally{file.disabled=target.disabled=false}
 }
 commit.onclick=()=>load({action:'import',event:target.value,rows:batch})
}
