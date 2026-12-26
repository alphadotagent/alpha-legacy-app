const $=id=>document.getElementById(id)
let state,personKey='',page='home',key='',rows=[],ref=crypto.randomUUID()
const date=t=>new Date(t).toLocaleString('es-CL',{timeZone:'America/Santiago'})
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const stage=x=>x.internal.sent?'Envío registrado':x.link?'Por entregar':x.status
function render(){
 const q=$('q').value.toLowerCase().trim(),list=$('list')
 list.replaceChildren()
 $('count').textContent=rows.length+' participaciones · '+rows.filter(x=>x.link&&!x.internal.sent).length+' por entregar'
 const shown=rows.filter(x=>(!$('filter').value||stage(x)===$('filter').value)&&[x.name,x.title,x.group,x.role,x.work,x.internal.institution].join(' ').toLowerCase().includes(q)).sort((a,b)=>b.date.localeCompare(a.date))
 for(const x of shown){
  const a=document.createElement('article'),m=x.internal
  a.innerHTML=`<small>${esc(x.date)} · ${esc(stage(x))}</small><h2>${esc(x.name)}</h2>
  <b>${esc(x.title)}</b><p>${esc([x.role,x.group,m.institution].filter(Boolean).join(' · '))}</p>
  <p>${esc(x.work)}</p>`
  const action=(label,fn,parent=a)=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;parent.append(b)
  }
  function change(action,fields={}){
   return load({...fields,action,ref:x.ref,title:x.title,date:x.date,version:m.version})
  }
  if(state.admin&&x.status==='Pendiente'){
   const f=document.createElement('form')
   f.innerHTML='<label>Responsable de la revisión<input required maxlength=70 name=reviewer></label><label>¿Cómo comprobaste el aporte?<input required name=basis maxlength=150 placeholder="Ej. Lista de asistencia y entrega revisada"></label><button>Confirmar participación</button>'
   f.onsubmit=async e=>{e.preventDefault();if(confirm('¿Confirmas el nombre, el rol, la fecha y el aporte? Después solo podrás modificar el contacto.'))await change('confirm',Object.fromEntries(new FormData(f)))}
   a.append(f)
  }else if(state.admin&&!x.link){
   action('Emitir constancia y generar enlace',()=>{if(confirm('¿Autorizas compartir nombre, rol, actividad, fecha y aporte con quien reciba el enlace?'))change('issue',{approved:true})})
  }else if(x.link){
   const message='Hola, '+x.name+'. Gracias por tu aporte en '+x.title+'. Desde Alpha Docere te compartimos tu constancia. Puedes verificarla y presentarla en tu institución desde este enlace: '+x.link
   const l=document.createElement('a');l.href=x.link;l.target='_blank';l.rel='noreferrer';l.textContent='Comprobar la firma en Micelio ↗';a.append(l)
   const tools=document.createElement('div');tools.className='tools';a.append(tools)
   const note=document.createElement('p');note.setAttribute('role','status')
   async function copy(text){try{await navigator.clipboard.writeText(text);note.textContent='Copiado'}catch{prompt('Copia el contenido',text)}}
   action('Copiar enlace',()=>copy(x.link),tools)
   action('Copiar mensaje',()=>copy(message),tools)
   action('WhatsApp',()=>window.open('https://wa.me/'+(m.phone||'')+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer'),tools)
   action('Correo',()=>{location.href='mailto:'+(m.email||'')+'?subject='+encodeURIComponent('Tu constancia de Alpha Docere')+'&body='+encodeURIComponent(message)},tools)
   a.append(note)
   const d=document.createElement('details')
   d.innerHTML='<summary>Revisar mensaje y registrar envío</summary><textarea readonly rows=6 aria-label="Mensaje preparado"></textarea><p>Abrir la aplicación no confirma la entrega. Registra el envío después de hacerlo.</p><select aria-label="Canal utilizado"><option>WhatsApp</option><option>Correo</option><option>Otro</option></select>'
   d.querySelector('textarea').value=message
   action('Ya lo envié',()=>{if(confirm('¿Ya enviaste esta constancia? Se anotará tu declaración.'))change('sent',{channel:d.querySelector('select').value})},d)
   if(m.sent){const info=document.createElement('p');info.textContent='Último envío declarado · '+m.channel+' · '+date(m.sent);a.append(info)}
   a.append(d)
  }
  extraActions(a,x,action,change)
  const d=document.createElement('details')
  d.innerHTML='<summary>Ficha privada y revisión</summary>'
  for(const [k,v] of [['Institución',m.institution],['WhatsApp',m.phone],['Correo',m.email],['Revisión',m.reviewer],['Antecedente',m.basis],['Confirmación',m.checked&&date(m.checked)],['Emisión',m.approved&&date(m.approved)]]){
   if(v){const p=document.createElement('p');p.textContent=k+' · '+v;d.append(p)}
  }
  const edit=document.createElement('form')
  edit.innerHTML=$('add').innerHTML
  edit.querySelector('select').remove();edit.querySelector('#linked').remove()
  edit.querySelector('h2').textContent=x.status==='Pendiente'?'Editar registro':'Editar contacto'
  for(const field of edit.elements){
   if(!field.name)continue
   field.value=m[field.name]??x[field.name]??''
   if(['title','date'].includes(field.name)||x.status!=='Pendiente'&&!['institution','phone','email'].includes(field.name))field.disabled=true
  }
  edit.querySelector('button').textContent='Guardar cambios'
  edit.onsubmit=e=>{e.preventDefault();change('edit',Object.fromEntries(new FormData(edit)))}
  d.append(edit);a.append(d);list.append(a)
 }
 if(!shown.length)list.textContent='Sin participaciones para esta búsqueda.'
}
let busy=false
async function load(body){
 if(busy)return false
 busy=true;$('error').textContent='';$('desk').setAttribute('aria-busy','true')
 try{
 const r=await fetch('/api/micelio',{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined})
 const out=await r.json();if(!r.ok){if(out.error?.includes('desactivado')&&!$('desk').hidden){location.reload();return false}throw Error(out.error)}
 state=out;rows=out.people;refreshPanel();$('login').hidden=true;$('desk').hidden=false;$('login').reset()
 if(body){$('filter').value='';$('q').value=''}
 render()
 if(body?.ref){
  const i=rows.filter(x=>true).sort((a,b)=>b.date.localeCompare(a.date)).findIndex(x=>x.ref===body.ref&&x.date===body.date&&x.title===body.title.trim().replace(/\s+/g,' '))
  const item=$('list').children[i]
  if(item){item.classList.add('selected');item.scrollIntoView({block:'center'})}
 }
 return true
 }catch(e){$('error').textContent=e.message;scrollTo(0,0)}
 finally{busy=false;$('desk').setAttribute('aria-busy','false')}
}
$('login').onsubmit=e=>{e.preventDefault();key=e.target.querySelector('input').value.trim();load()}
$('q').oninput=render;$('filter').onchange=render;$('reload').onclick=()=>load()
$('add').onsubmit=async e=>{
 e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true
 if(await load({...Object.fromEntries(new FormData(f)),ref,personKey})){
 clearPerson();ref=crypto.randomUUID();for(const k of ['name','role','work','email','phone'])f.elements.namedItem(k).value=''
 }
 b.disabled=false
}
