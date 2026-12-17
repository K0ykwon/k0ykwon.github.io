import {createServer} from 'node:http'
import {Readable} from 'node:stream'
import './build.mjs'
const {default:app}=await import('../dist/server/index.js')
const i=process.argv.indexOf('--port')
const port=Number(i<0?process.env.PORT||4173:process.argv[i+1])
createServer(async(req,res)=>{
  try {
    const options={method:req.method, headers:req.headers}
    if(req.method==='POST')Object.assign(options,{body:Readable.toWeb(req),duplex:'half'})
    const response=await app.fetch(new Request('http://'+req.headers.host+req.url,options),{OPENAI_API_KEY:process.env.OPENAI_API_KEY})
    res.writeHead(response.status,Object.fromEntries(response.headers))
    if(response.body)Readable.fromWeb(response.body).pipe(res)
    else res.end()
  }catch{res.writeHead(500);res.end()}
}).listen(port,'0.0.0.0',()=>console.log('Listening on',port))
