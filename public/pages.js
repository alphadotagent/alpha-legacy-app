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
 for(const b of $('nav').children){
  b.hidden=b.dataset.page==='team'&&!state.admin
  b.onclick=()=>showPage(b.dataset.page)
  b.setAttribute('aria-pressed',b.dataset.page===page)
 }
 panel.hidden=page==='home';$('columns').hidden=!panel.hidden;panel.replaceChildren()
 if(panel.hidden)return
 if(page==='team'&&state.admin){
  panel.innerHTML='<form><h2>Dar acceso</h2><label>Nombre del operador<input required maxlength=60></label><p>Puede leer todas las fichas, registrar, editar pendientes y preparar entregas. La administración conserva emisión, revisión e invitaciones.</p><button>Crear clave individual</button></form><div></div>'
  panel.firstChild.onsubmit=async e=>{e.preventDefault();if(await load({action:'team',name:e.target.querySelector('input').value}))showSecret('Clave personal',state.issuedKey)}
  for(const u of state.staff){
   const a=document.createElement('article');a.innerHTML='<b>'+esc(u.name)+'</b> '+(u.disabled?'Desactivado':'<button>Desactivar</button>')
   if(!u.disabled)a.lastChild.onclick=()=>{if(confirm('¿Retirar el acceso?'))load({action:'disable',id:u.id})}
   panel.lastChild.append(a)
  }
 }else if(page==='people'){
  panel.innerHTML='<div><h2>Trayectorias</h2><p>Vincula el siguiente aporte desde la ficha correcta. Los nombres iguales permanecen separados.</p><input type=search placeholder="Buscar por nombre"></div><div></div>'
  const groups=new Map()
  for(const x of rows.slice().sort((a,b)=>b.date.localeCompare(a.date))){
   if(!groups.has(x.personKey))groups.set(x.personKey,[])
   groups.get(x.personKey).push(x)
  }
  for(const list of groups.values()){
   const x=list[0],a=document.createElement('article')
   a.innerHTML='<h2>'+esc(x.name)+'</h2><small>'+list.length+' participaciones · '+esc(x.personKey.slice(0,8))+'</small>'+list.map(i=>'<p><b>'+esc(i.date+' · '+i.title)+'</b><br>'+esc(i.role+' · '+i.work)+' · '+esc(i.status)+'</p>').join('')+'<button>Sumar participación</button>'
   a.lastChild.onclick=()=>{
    showPage('home');clearPerson();personKey=x.personKey
    const f=$('add');f.reset()
    for(const k of ['name','role','email','phone','institution'])f.elements.namedItem(k).value=x.internal[k]||x[k]||''
    $('linked').innerHTML='Misma trayectoria · '+esc(x.name)+' <button type=button>Desvincular</button>'
    $('linked').lastChild.onclick=clearPerson;f.scrollIntoView()
   }
   panel.lastChild.append(a)
  }
  panel.querySelector('input').oninput=e=>{for(const a of panel.lastChild.children)a.hidden=!a.querySelector('h2').textContent.toLowerCase().includes(e.target.value.toLowerCase())}
 }else if(page==='events'){
  panel.innerHTML=`<div><form id=newEvent><h2>Crear evento</h2><label>Nombre<input name=title maxlength=90 required></label><label>Fecha<input type=date name=date required></label><label>Espacio<select name=space>${['Universidad','Colegio','Hub de innovación','Centro cultural','Junta de vecinos','Feria','Otro'].map(v=>'<option>'+v+'</option>').join('')}</select></label><label>Lugar<input name=place maxlength=80></label><button>Guardar evento</button></form>
  <article><h2>Importar Excel</h2><button id=sample>Descargar plantilla</button><select id=target aria-label="Destino"></select><input id=file type=file accept=".xlsx"><div id=preview></div><button hidden id=commit>Confirmar importación</button></article></div><div id=calendar></div>`
  $('newEvent').onsubmit=e=>{e.preventDefault();load({action:'event',...Object.fromEntries(new FormData(e.target))})}
  $('target').replaceChildren(new Option('Seleccionar evento…',''),...options())
  excelSetup()
  for(const e of calendar){
   const list=rows.filter(x=>x.event===e.id),a=document.createElement('article')
   a.innerHTML='<small>'+esc(e.date+' · '+e.space)+'</small><h2>'+esc(e.title)+'</h2>'+esc(e.place)+'<p>'+list.length+' en nómina · '+list.filter(x=>x.link).length+' emitidas</p><ul>'+list.map(x=>'<li>'+esc(x.name+' · '+x.role+' · '+x.status)+'</li>').join('')+'</ul><button>Agregar participante</button>'
   a.lastChild.onclick=()=>{showPage('home');clearPerson();$('add').reset();picker.value=e.id;picker.onchange();$('add').scrollIntoView()}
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
