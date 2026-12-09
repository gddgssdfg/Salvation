import { calculateBazi } from './bazi-service.mjs';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, sep, extname } from 'node:path';
const root = fileURLToPath(new URL('.', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg' };
const port = Number(process.env.PORT || 4173);
const server = http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if(pathname==='/api/fortune') {
      const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
      if(req.method!=='POST')return send(405,{error:'请使用 POST'});
      const origin=req.headers.origin;
      if(origin && origin!==`http://127.0.0.1:${port}` && origin!==`http://localhost:${port}`)return send(403,{error:'仅允许本机游戏页面调用'});
      if(!req.headers['content-type']?.startsWith('application/json'))return send(415,{error:'需要 JSON 数据'});
      try {let body='';for await(const chunk of req){body+=chunk;if(body.length>4096)return send(413,{error:'数据过大'});}
        const input=JSON.parse(body); return send(200,await calculateBazi(input));
      }catch(error){return send(400,{error:error.message});}
    }
    const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep) || !Object.hasOwn(types,extname(file))) {
      res.writeHead(403); return res.end('Forbidden');
    }
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-store' });
    res.end(data);
  } catch { res.writeHead(404); res.end('Not found'); }
});
server.listen(port, '127.0.0.1', () => console.log(`Salvation: http://127.0.0.1:${port}`));
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
