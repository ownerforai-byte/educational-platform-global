const fs=require('fs');
const syl=JSON.parse(fs.readFileSync('.perch/syllabus-units.json','utf8'));
// map existing mindmap dirs
const exist={};
function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=d+'/'+e.name;if(e.isDirectory())walk(p);else if(e.name.endsWith('.json')&&!e.name.startsWith('_')){const parts=p.split('/');const cls=parts[3],subj=parts[4],unit=parts[5];(exist[cls+'|'+subj]=exist[cls+'|'+subj]||new Set()).add(unit);}}}
walk('content/visuals/mindmaps');
for(const clsKey of Object.keys(syl)){
  if(!clsKey.startsWith('class-11')&&!clsKey.startsWith('class-12'))continue;
  const cls=clsKey.replace('-notes','');
  for(const subj of Object.keys(syl[clsKey])){
    const units=syl[clsKey][subj].map(u=>u.id);
    const have=exist[cls+'|'+subj]||new Set();
    const missing=units.filter(u=>!have.has(u));
    const extra=[...have].filter(u=>!units.includes(u));
    console.log(cls,subj,'units='+units.length,'have='+have.size,'MISSING='+missing.length, missing.length?missing.join(','):'', extra.length?('EXTRA:'+extra.join(',')):'');
  }
}
