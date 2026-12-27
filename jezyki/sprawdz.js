/* node jezyki/sprawdz.js de  - pokazuje, czego brakuje w jezyki/de.js względem en.js */
const fs=require('fs'),d=l=>{const TLUM={};new Function('TLUM',fs.readFileSync(__dirname+'/'+l+'.js','utf8'))(TLUM);return TLUM};
const en=d('en'),x=d(process.argv[2]||'en'),nr=s=>(String(s).match(/\{\d\}/g)||[]).sort().join();
for(const k in en){if(!(k in x))console.log('BRAK: '+k);else if(typeof x[k]==='string'&&nr(x[k])!==nr(k))console.log('ZŁE MIEJSCA {}: '+k)}
for(const k in x)if(!(k in en))console.log('NIEZNANE: '+k);
