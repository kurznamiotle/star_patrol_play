/* node zloz.js [--test]: kopiuje grę do www/ i dokłada most do Androida */
const fs=require('fs'),P=__dirname+'/../',W=__dirname+'/www/',TEST=process.argv.includes('--test');
fs.rmSync(W,{recursive:true,force:true});fs.mkdirSync(W);
for(const f of['img','font','dzwiek','jezyki','icon-192.png','wersja.json'])fs.cpSync(P+f,W+f,{recursive:true});
let h=fs.readFileSync(P+'index.html','utf8');const m='<script>\nconst VER=';if(h.split(m).length!==2)throw Error('nie ma gdzie wstawić mostu');
fs.writeFileSync(W+'index.html',h.replace(m,'<script src="most.js"></script>\n'+m).replace(/<link rel="manifest"[^>]*>/,''));
require('esbuild').buildSync({entryPoints:[__dirname+'/most.src.js'],bundle:true,minify:true,format:'iife',target:'chrome100',define:{TEST:String(TEST)},outfile:W+'most.js'});
console.log('www gotowe, '+(TEST?'reklamy próbne':'PRAWDZIWE reklamy'));
