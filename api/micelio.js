export default async function handler(req,res){
 res.setHeader('Cache-Control','private,no-store')
 const secret=process.env.LEGACY_ADMIN?.trim(),key=process.env.LEGACY_REVIEW?.trim()
 if(!secret||req.headers.authorization!=='Bearer '+secret)return res.status(401).json({error:'Revisa la clave del equipo.'})
 if(!key)return res.status(503).json({error:'Falta configurar la revisión interna.'})
 if(!['GET','POST'].includes(req.method))return res.status(405).end()
 try{
  const upstream=await fetch('https://micelio-alpha-docere.vercel.app/api/legacy',{method:req.method,headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:req.method==='POST'?JSON.stringify(req.body):undefined})
  return res.status(upstream.status).json(await upstream.json())
 }catch{return res.status(502).json({error:'No se pudo consultar Micelio.'})}
}
