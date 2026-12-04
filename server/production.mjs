import {createServer} from 'node:http';
import {pathToFileURL} from 'node:url';
import {realpathSync} from 'node:fs';
import {handleTracking} from './tracking.ts';

const json=(response,status,body)=>{
  response.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  response.end(JSON.stringify(body));
};

/** Nginx serves the site; this loopback-only service owns validated API requests. */
export function createProductionServer(handler=handleTracking){
  return createServer({requestTimeout:15000,headersTimeout:10000,keepAliveTimeout:5000},async(request,response)=>{
    if(request.url==='/healthz'&&request.method==='GET'){json(response,200,{status:'ok'});return}
    if(request.url?.split('?')[0]!=='/api/tracking'){json(response,404,{error:{code:'NOT_FOUND',message:'Endpoint not found.'}});return}
    if(!['POST','GET','HEAD','OPTIONS'].includes(request.method||'')){response.setHeader('Allow','POST');json(response,405,{error:{code:'INVALID_INPUT',message:'Method not allowed.'}});return}
    try{
      const chunks=[];let bytes=0;
      await new Promise((resolve,reject)=>{
        request.on('data',chunk=>{bytes+=chunk.length;if(bytes<=4096)chunks.push(chunk)});
        request.on('end',resolve);request.on('error',reject);request.on('aborted',()=>reject(new Error('Request aborted')));
      });
      if(bytes>4096){json(response,413,{error:{code:'INVALID_INPUT',message:'This tracking request is too large.'}});return}
      const method=request.method||'GET';
      const input=new Request('http://127.0.0.1/api/tracking',{method,headers:{'content-type':String(request.headers['content-type']||'')},...(!['GET','HEAD'].includes(method)?{body:Buffer.concat(chunks).toString('utf8')}:{})});
      const result=await handler(input);response.writeHead(result.status,Object.fromEntries(result.headers));response.end(await result.text());
    }catch{
      if(!response.headersSent)json(response,503,{error:{code:'PROVIDER_UNAVAILABLE',message:'Please contact WOW Shippings for an update.'}});
      else response.end();
    }
  });
}

if(process.argv[1]&&import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href){
  const port=Number(process.env.PORT||3100);
  if(!Number.isInteger(port)||port<1024||port>65535)throw new Error('Invalid API port.');
  const server=createProductionServer();
  server.listen(port,'127.0.0.1',()=>console.log(`WOW API listening on loopback port ${port}`));
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{server.close(()=>process.exit(0));setTimeout(()=>process.exit(1),10000).unref()});
}
