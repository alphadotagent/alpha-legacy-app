export default async function handler(req,res){
 res.setHeader('Cache-Control','private,no-store')
 const secret=process.env.LEGACY_ADMIN?.trim(),key=process.env.MICELIO_LEGACY?.trim()
 if(!secret||req.headers.authorization!=='Bearer '+secret)return res.status(401).json({error:'Revisa la clave del equipo.'})
 if(!key)return res.status(503).json({error:'Integración pendiente de configurar.'})
 if(!['GET','POST'].includes(req.method))return res.status(405).end()
 try{
  const {ref,title,name,role,date,work,group}=req.body||{}
  const upstream=await fetch('https://micelio-alpha-docere.vercel.app/api/requests',{method:req.method,headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:req.method==='POST'?JSON.stringify({ref,title,name,role,date,work,group}):undefined})
  return res.status(upstream.status).json(await upstream.json())
 }catch{return res.status(502).json({error:'No se pudo consultar Micelio.'})}
}
