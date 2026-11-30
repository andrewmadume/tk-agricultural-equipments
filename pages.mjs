import fs from 'node:fs/promises';
import worker from './dist/server/index.js';
await fs.mkdir('docs/assets',{recursive:true});await fs.mkdir('docs/images',{recursive:true});
for(const path of ['/','/assets/site.js','/assets/site.css','/images/tractor.jpg','/images/fields.jpg','/favicon.svg']){
 const response=await worker.fetch(new Request('https://preview.example'+path),{});
 let body=Buffer.from(await response.arrayBuffer());
 if(path==='/'||path.endsWith('.js'))body=Buffer.from(body.toString().replaceAll('/images/','./images/').replaceAll('href="/favicon.svg"','href="./favicon.svg"').replaceAll('href="/assets/','href="./assets/').replaceAll('src="/assets/','src="./assets/').replaceAll('https://tk-agricultural-equipment.the-tasseoma-1204.chatgpt.site./images/tractor.jpg','https://andrewmadume.github.io/tk-agricultural-equipments/images/tractor.jpg'));
 await fs.writeFile('docs'+(path==='/'?'/index.html':path),body);
}
await fs.writeFile('docs/.nojekyll','');console.log('Built GitHub Pages site in docs/.');
