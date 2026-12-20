const fs=require('fs');
const dir='content/visuals/mindmaps/class-11/physics/thermodynamics';
console.log('files:', fs.readdirSync(dir).join(', '));
const jf=dir+'/'+fs.readdirSync(dir).find(f=>f.endsWith('.json'));
if(jf){const j=JSON.parse(fs.readFileSync(jf,'utf8'));const cnt=(n)=>1+(n.children||[]).reduce((a,c)=>a+cnt(c),0);
console.log(jf,'| keys:',Object.keys(j).join(','),'| title:',j.title,'| source:',j.source,'| root nodes:',j.root?cnt(j.root):'NO ROOT');}
