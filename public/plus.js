function clearPerson(){personKey='';$('linked').replaceChildren()}
function showPage(next){page=next;refreshPanel();$('nav').scrollIntoView()}
function extraActions(a,x,action,change){
 if(x.link)action('Diploma · Imprimir PDF',async()=>{
  if(!await change('print')||!state.qr)return
  if(!state.people.some(item=>item.link===x.link))return alert('La constancia cambió. Vuelve a abrirla.')
  const r=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(x.link.split('#')[1].split('.')[0].replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))))
  $('paper')?.remove()
  const sheet=document.createElement('div');sheet.id='paper'
  sheet.innerHTML=`<small>✳　ALPHA DOCERE　 /　 LEGACY</small><h1>Diploma de participación</h1>Otorgado a<h2>${esc(r.name)}</h2><p>Por su participación en <b>${esc(r.event)}</b> · ${esc(r.date)}</p><b>${esc(r.role)}</b><p>${esc(r.work)}</p><a href="${esc(x.link)}"><img src="${state.qr}" alt="QR">Comprobar firma y vigencia en Micelio</a><footer>Folio ${esc(r.folio)} · Emisión ${esc(r.issued)} · Piloto sin validez institucional</footer>`
  document.body.append(sheet);await sheet.querySelector('img').decode();window.print();sheet.remove()
 })
 const note=s=>{const p=document.createElement('p');p.textContent=s;a.append(p)}
 const r=x.response
 if(r.institution)note(r.institution+' · '+(r.decision?r.decision+' · '+r.by+' · '+r.position+' · Declaración externa sin identidad verificada':r.until>Date.now()?'Invitación pendiente hasta '+date(r.until):'Invitación vencida'))
 if(state.admin&&x.link&&!r.decision){
  action(r.institution?'Reemplazar invitación':'Solicitar corroboración',async()=>{
   const institution=prompt('Institución invitada. El enlace comparte nombre, actividad, fecha, rol y aporte. Solo para destinatarios autorizados.')
   if(institution&&await change('invite',{institution}))showSecret('Enlace privado de un uso · 48 horas',location.origin+'/testigo.html#'+state.invitation)
  })
  if(r.institution)action('Cancelar invitación',()=>change('cancelInvite'))
 }
 if(state.admin&&x.status!=='Pendiente'){
  action(x.link?'Revocar y corregir':'Reabrir revisión',()=>{
   const reason=prompt('Motivo interno. Se invalidará la constancia anterior y tendrás que revisar los datos y emitir de nuevo.')
   if(reason?.trim())change('withdraw',{reason})
  })
  a.lastChild.className='warn'
 }
 for(const w of x.withdrawn)note('Revocada · '+date(w.at)+' · '+w.folio+' · '+w.reason)
}
function showSecret(title,text){
 const d=document.createElement('dialog')
 d.style='width:min(420px,95vw);border:0;border-radius:18px'
 d.innerHTML='<b></b><p>Guárdalo ahora. No volverá a mostrarse.</p><textarea readonly rows=5></textarea><button>Copiar</button> <button>Cerrar</button>'
 d.querySelector('b').textContent=title;d.querySelector('textarea').value=text
 d.querySelector('button').onclick=async e=>{await navigator.clipboard.writeText(text);e.target.textContent='Copiado'}
 d.lastChild.onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal()
}
