// Vorschau im Browser: http://localhost:5173
const http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'../www');
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.woff2':'font/woff2'};
http.createServer((q,r)=>{const p=path.normalize(path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html')));if(!p.startsWith(root+path.sep)||!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(p)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(p).pipe(r)}).listen(5173,'127.0.0.1');
