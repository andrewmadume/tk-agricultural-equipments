import {build} from 'esbuild';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
// Resolve within Node so native tooling does not enumerate restricted ancestor folders.
const virtualFiles={name:'workspace-files',setup(b){b.onResolve({filter:/.*/},async args=>{let file;if(path.isAbsolute(args.path))file=args.path;else if(args.path.startsWith('.')){const base=path.resolve(args.importer?path.dirname(args.importer):process.cwd(),args.path);for(const suffix of ['','.tsx','.ts','.js','.mjs','/index.js']){try{if((await fs.stat(base+suffix)).isFile()){file=base+suffix;break}}catch{}}}else file=createRequire(path.isAbsolute(args.importer)?args.importer:path.join(process.cwd(),'main.tsx')).resolve(args.path);if(!file)throw Error('Unresolved '+args.path);return {path:file,namespace:'workspace'}});b.onLoad({filter:/.*/,namespace:'workspace'},async args=>({contents:await fs.readFile(args.path),loader:args.path.endsWith('.tsx')?'tsx':args.path.endsWith('.ts')?'ts':'js'}))}};
const bundle=opts=>build({...opts,plugins:[virtualFiles]});
await fs.mkdir('dist/server',{recursive:true});
const js=await bundle({entryPoints:[process.cwd()+'/main.tsx'],bundle:true,minify:true,write:false,format:'esm',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}});
const ssr=await bundle({stdin:{contents:"import React from 'react';import {renderToString} from './node_modules/react-dom/cjs/react-dom-server-legacy.browser.production.js';import Home from './app/page.tsx';export default renderToString(React.createElement(Home));",resolveDir:process.cwd()},bundle:true,minify:true,write:false,format:'esm',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}});
const rendered=(await import('data:text/javascript;base64,'+Buffer.from(ssr.outputFiles[0].contents).toString('base64'))).default;
const css=(await fs.readFile('app/globals.css','utf8')).replace("@import 'tailwindcss';",'');
const structured=JSON.stringify({'@context':'https://schema.org','@type':'LocalBusiness',name:'TK Agricultural Equipment Supplier',address:{'@type':'PostalAddress',addressLocality:'Harare',addressCountry:'ZW'}});
const html=`<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TK Agricultural Equipment Supplier | Harare, Zimbabwe</title><meta name="description" content="Agricultural equipment and farming solutions in Harare, Zimbabwe. Request an equipment quotation from TK Agricultural Equipment Supplier."><meta property="og:title" content="TK Agricultural Equipment Supplier"><meta property="og:description" content="Powering Agriculture. Growing Tomorrow."><meta property="og:type" content="website"><meta property="og:image" content="https://tk-agricultural-equipment.the-tasseoma-1204.chatgpt.site/images/tractor.jpg"><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/assets/site.css"><script type="application/ld+json">${structured}</script></head><body><div id="root"></div><script type="module" src="/assets/site.js"></script></body></html>`;
const assets={'/':{type:'text/html; charset=utf-8',data:Buffer.from(html).toString('base64')},'/assets/site.js':{type:'application/javascript',data:Buffer.from(js.outputFiles[0].contents).toString('base64')},'/assets/site.css':{type:'text/css',data:Buffer.from(css).toString('base64')}};
assets['/'].data=Buffer.from(html.replace('<div id="root"></div>','<div id="root">'+rendered+'</div>')).toString('base64');
for(const [path,type]of [['/images/tractor.jpg','image/jpeg'],['/images/fields.jpg','image/jpeg'],['/favicon.svg','image/svg+xml']])assets[path]={type,data:(await fs.readFile('public'+path)).toString('base64')};
const source=`const assets=${JSON.stringify(assets)};export default {async fetch(req,env){const path=new URL(req.url).pathname;if(path==='/api/enquiry')return handleEnquiry(req,env);if(req.method!=='GET'&&req.method!=='HEAD')return new Response('Method not allowed',{status:405});const item=assets[path];if(!item)return new Response('Not found',{status:404});return new Response(req.method==='HEAD'?null:Uint8Array.from(atob(item.data),c=>c.charCodeAt(0)),{headers:{'Content-Type':item.type,'Cache-Control':path==='/'?'no-cache':'public,max-age=3600','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'"}})}};`;
// Keep the handler name stable for the Worker wrapper.
const workerSource=source.replace('return handleEnquiry(req,env)','return __enquiry(req,env)');
const server=await bundle({stdin:{contents:`import {handleEnquiry as __enquiry} from './lib/enquiry.ts';\n${workerSource}`,resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'browser',target:'es2022',minify:true});
await fs.writeFile('dist/server/index.js',server.outputFiles[0].contents);
try{await fs.access('.openai/hosting.json');await fs.mkdir('dist/.openai',{recursive:true});await fs.copyFile('.openai/hosting.json','dist/.openai/hosting.json')}catch{}
console.log('Built React app and self-contained enquiry Worker.');





