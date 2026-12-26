export default async function handler(req,res){
 res.setHeader('Cache-Control','private,no-store')
 const secret=process.env.LEGACY_ADMIN?.trim(),key=process.env.LEGACY_REVIEW?.trim()
 const token=req.headers.authorization?.match(/^Bearer ([A-Za-z0-9_-]{32,128})$/)?.[1]
 const guest=req.headers['x-guest']
 if(guest&&!/^[A-Za-z0-9_-]{43}$/.test(guest))return res.status(400).json({error:"Enlace inválido."})
 if(!secret||(!token&&!guest))return res.status(401).json({error:'Revisa la clave del equipo.'})
 if(!key)return res.status(503).json({error:'Falta configurar la revisión interna.'})
 if(!['GET','POST'].includes(req.method))return res.status(405).end()
 try{
  const upstream=await fetch('https://micelio-alpha-docere.vercel.app/api/legacy',{method:req.method,headers:{...(guest?{'x-guest':guest}:{'x-operator':token===secret?'admin':token}),Authorization:'Bearer '+key,'Content-Type':'application/json'},body:req.method==='POST'?JSON.stringify(req.body):undefined})
  return res.status(upstream.status).json(await upstream.json())
 }catch{return res.status(502).json({error:'No se pudo consultar Micelio.'})}
}
