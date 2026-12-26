const directoryUI={kind:'roles',archived:false,query:'',company:''}
function drawDirectory(panel,calendar){
 const d=state.directory,u=directoryUI
 const companies=page==='companies'
 const kind=companies?'companies':u.kind,medals=kind==='medals'
 const singular=companies?'empresa o institución':medals?'medalla':'rol'
 panel.innerHTML=`<div><small>${companies?'Uso privado · Administración':'Catálogo del equipo'}</small><h2>${companies?'Empresas y aliados':'Roles y medallas'}</h2>
 ${companies?'<p>Registra la organización una vez y agrega un aporte por actividad. Los contactos y el seguimiento son privados.</p>':'<div class="row" id="catalogTabs"></div><p>El rol indica qué hizo una persona. La medalla reconoce una competencia observada. Editar el catálogo conserva los textos anteriores.</p><details><summary>Ejemplo · AI Day Barrio Yungay</summary><p>Conversatorio → Panelista o Moderador/a<br>Cypher tecnológico → Presentador/a de pitch<br>Expo → Atención de stand o Demostración de robótica<br>Escenario → DJ, Beatboxer o Técnica de sonido<br>Campaña → Coordinación de acopio solidario</p><a target="_blank" rel="noopener" href="https://luma.com/jc4lpi6q">Programa de referencia ↗</a></details>'}
 <div id="dirForm"></div></div><div><input type="search" aria-label="Buscar en catálogo" placeholder="Buscar por nombre o descripción"><select aria-label="Estado del catálogo"><option>Activos</option><option>Archivados</option></select><p id="dirCount" aria-live="polite"></p><div id="dirList"></div></div>`
 if(!companies)for(const [k,t] of [['roles','Roles'],['medals','Medallas']]){
  const btn=control($('catalogTabs'),t,()=>{u.kind=k;u.query='';u.archived=false;drawDirectory(panel,calendar)})
  btn.setAttribute('aria-pressed',k===kind)
 }
 const input=panel.querySelector('input[type=search]'),status=panel.querySelector('select')
 const save=(kind,data)=>load({action:'directory',version:d.version,kind,...data})
 const field=(name,label,max,required=false)=>'<label>'+label+'<input name="'+name+'" maxlength="'+max+'" '+(required?'required':'')+'></label>'
 function form(item={},contribution=false,company=''){
  const f=document.createElement('form')
  const title=contribution?'aporte':singular
  f.innerHTML='<h2>'+(item.id?'Editar ':'Crear ')+title+'</h2>'
  if(contribution){
   f.innerHTML+='<p></p><label>Actividad<select required name="event"></select></label><label>Vínculo<select name="type"></select></label>'+field('work','Aporte concreto · dinero, equipos, difusión u otro',180,true)
   f.querySelector('p').textContent=d.companies.find(x=>x.id===company).name
   f.elements.event.add(new Option('Elige una actividad',''))
   for(const e of calendar)f.elements.event.add(new Option(e.title+' · '+e.date,e.id))
   for(const t of d.types)f.elements.type.add(new Option(t,t))
  }else{
   f.innerHTML+=field('name','Nombre',companies?80:42,true)
   if(companies)f.innerHTML+=field('contact','Contacto privado · opcional',120)+'<label>Próximo contacto<input type=date name=next></label>'+field('notes','Siguiente paso',180)
   else f.innerHTML+=field('group',medals?'¿Qué debe demostrar la persona?':'Área de trabajo',140,true)
  }
  for(const el of f.elements)if(item[el.name])el.value=item[el.name]
  const submit=document.createElement('button')
  submit.textContent=item.id?'Guardar cambios':'Guardar '+title;f.append(submit)
  if(item.id||contribution)control(f,'Cancelar',()=>form())
  f.onsubmit=async e=>{
   e.preventDefault()
   const data=Object.fromEntries(new FormData(f))
   if(contribution)data.company=company
   if(item.id)data.id=item.id
   u.query='';u.archived=false;u.company=company||item.id||''
   if(await save(contribution?'support':kind,data)){
    $('dirCount').textContent='Guardado · '+$('dirCount').textContent
    $('dirCount').scrollIntoView({block:'center'})
   }
  }
  $('dirForm').replaceChildren(f)
  if(item.id||contribution){f.scrollIntoView({block:'center'});f.elements[0].focus({preventScroll:true})}
 }
 function archive(a,x,k){
  control(a,x.archived?'Restaurar':'Archivar',()=>{
   if(x.archived||confirm('¿Archivar este registro? Se mantiene el historial.'))save(k,{id:x.id,archived:!x.archived})
  })
 }
 const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 function list(){
  const out=$('dirList');out.replaceChildren()
  const found=d[kind].filter(x=>!!x.archived===u.archived&&norm([x.name,x.group,x.contact,x.notes].join(' ')).includes(norm(u.query.trim())))
  found.sort((a,b)=>companies?Number(b.id===u.company)-Number(a.id===u.company)||(a.next||'9999').localeCompare(b.next||'9999'):a.group.localeCompare(b.group,'es')||a.name.localeCompare(b.name,'es'))
  $('dirCount').textContent=found.length+' registros'
  if(!found.length)out.textContent=u.query?'Prueba otra búsqueda.':'Sin registros en esta vista.'
  for(const x of found){
   const a=document.createElement('article')
   a.className='dirCard'
   a.innerHTML='<h2>'+esc(x.name)+'</h2>'
   if(companies){
    const history=d.support.filter(c=>c.company===x.id).map(c=>({...c,e:calendar.find(e=>e.id===c.event)})).sort((a,b)=>(b.e?.date||'').localeCompare(a.e?.date||''))
    const total=new Set(history.filter(c=>!c.archived).map(c=>c.event)).size
    a.insertAdjacentHTML('beforeend','<small>'+total+' actividades · '+esc(x.next?'Contactar el '+x.next:'Sin fecha de seguimiento')+'</small><p>'+esc(x.contact)+'</p><p>'+esc(x.notes)+'</p>')
    if(!x.archived)control(a,'Registrar aporte',()=>form({},true,x.id))
    if(history.length){
     const h=document.createElement('details');h.open=u.company===x.id
     h.innerHTML='<summary>Historial de colaboraciones</summary>'
     for(const c of history){
      const box=document.createElement('section')
      box.innerHTML='<small>'+esc(c.e?.date)+' · '+esc(c.type)+(c.archived?' · Archivado':'')+'</small><p><b>'+esc(c.e?.title)+'</b><br>'+esc(c.work)+'</p>'
      if(!x.archived){
       if(!c.archived)control(box,'Editar aporte',()=>form(c,true,x.id))
       archive(box,c,'support')
      }
      h.append(box)
     }
     a.append(h)
    }
   }else a.insertAdjacentHTML('beforeend','<p>'+esc(x.group)+'</p>')
   if(!x.archived)control(a,'Editar',()=>form(x))
   archive(a,x,kind);out.append(a)
  }
 }
 input.value=u.query;status.selectedIndex=Number(u.archived)
 input.oninput=()=>{u.query=input.value;list()}
 status.onchange=()=>{u.archived=!!status.selectedIndex;list()}
 form();list()
}
