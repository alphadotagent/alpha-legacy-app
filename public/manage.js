function control(parent,text,callback){
 const el=document.createElement('button')
 el.type='button';el.textContent=text;el.onclick=callback;parent.append(el)
 return el
}
function eventVisibility(a,e){
 if(!state.admin)return
 if(!e.eligible){a.insertAdjacentHTML('beforeend','<small>Actividad de práctica · Excluida del perfil público</small>');return}
 control(a,e.listed?'Ocultar del perfil institucional':'Mostrar en Alpha Docere',()=>{
  if(!e.listed&&!confirm('Se publicarán título, fecha, tipo y lugar. Comprueba que no haya datos privados y que tengas autorización.'))return
  load({action:'showEvent',event:e.id,visible:!e.listed})
 })
}
function manageStep(step,i,groups){
 const d=document.createElement('details')
 d.innerHTML='<summary>Vincular o reconocer este aporte</summary>'
 const update=(action,more)=>load({action,item:i.ref,event:i.event,personKey:i.personKey,version:i.internal.version,...more})
 if(i.status!=='Pendiente'){
  const skill=document.createElement('select')
  skill.setAttribute('aria-label','Competencia reconocida')
  skill.add(new Option('Sin medalla',''))
  for(const name of state.badges)skill.add(new Option(name,name))
  if(i.badge&&!state.badges.includes(i.badge))skill.add(new Option(i.badge+' · histórica',i.badge))
  skill.value=i.badge||''
  const criterion=document.createElement('p')
  skill.onchange=()=>criterion.textContent=state.directory?.medals.find(m=>m.name===skill.value&&!m.archived)?.group||''
  skill.onchange();d.append(skill,criterion)
  control(d,'Guardar medalla',()=>{
   if(skill.value!== (i.badge||'')&&confirm('Esta medalla describe el aporte observado. Cambiarla cierra el perfil compartido y requiere renovar el permiso.'))update('badge',{badge:skill.value})
  })
 }else d.insertAdjacentHTML('beforeend','<p>Confirma la participación para asignar una medalla.</p>')
 const select=document.createElement('select')
 select.setAttribute('aria-label','Trayectoria de destino')
 select.add(new Option('Seleccionar destino…','-'))
 if(groups.get(i.personKey).length>1)select.add(new Option('Separar en ficha propia',''))
 for(const [id,list] of groups){
  if(list.some(x=>x.event===i.event||x.eligible!==i.eligible))continue
  const x=list[0]
  select.add(new Option(x.name+' · '+id.slice(0,8)+' · '+x.title,id))
 }
 d.append(select)
 const move=control(d,'Mover este aporte',()=>{
  if(select.value==='-')return
  if(confirm('¿Verificaste la identidad? Mover «'+i.title+'» de '+i.name+' a '+select.selectedOptions[0].text+' cerrará los permisos de ambas trayectorias.'))update('relink',{target:select.value})
 })
 move.disabled=true;select.onchange=()=>move.disabled=select.value==='-'
 step.append(d)
}
function manageProfile(a,list){
 const personKey=list[0].personKey
 const current=state.profiles.find(p=>p.personKey===personKey)
 const available=list.filter(i=>i.eligible&&i.link)
 const info=document.createElement('p')
 info.textContent=current?.active?'Perfil compartido · '+current.selected+' aportes':available.length?'Perfil privado · '+available.length+' aportes disponibles':'Para compartir se requiere una constancia emitida fuera de simulación.'
 a.append(info)
 if(available.length)control(a,'Solicitar autorización',async()=>{
  if(!confirm('Verifica que todos los aportes pertenezcan a la misma persona. Entrega el enlace solo por su canal confirmado. Se reemplaza la invitación anterior.'))return
  if(await load({action:'openProfile',personKey}))showSecret('Enlace privado para elegir aportes · 48 horas',location.origin+'/perfil.html#editar/'+state.profileToken)
 })
 if(current?.active||current?.until>Date.now())control(a,'Cerrar perfil y acceso',()=>{
  if(confirm('¿Retirar la publicación e invalidar la invitación?'))load({action:'closeProfile',personKey})
 })
}
