export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return res.status(405).end()
 const b=req.body,key=process.env.LEGACY_REVIEW?.trim()
 if(!key||!['institution','view','publish','review','remove'].includes(b?.action)||JSON.stringify(b).length>30000)return res.status(400).json({error:'Solicitud inválida.'})
 try{
  const r=await fetch('https://micelio-alpha-docere.vercel.app/api/legacy',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','x-portfolio':'1'},body:JSON.stringify(b)})
  const data=await r.json()
  if(!r.ok)return res.status(r.status).json({error:data.error||'Acceso no disponible.'})
  if(data.portfolioVersion!==1)return res.status(502).json({error:'Versión incompatible.'})
  res.status(200).json(data)
 }catch{res.status(502).json({error:'No se pudo contactar a Micelio.'})}
}
