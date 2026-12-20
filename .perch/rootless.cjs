const fs=require('fs'),path=require('path');
const bad=[];
function walk(d){
  for(const e of fs.readdirSync(d,{withFileTypes:true})){
    const p=path.join(d,e.name);
    if(e.isDirectory()){walk(p);continue;}
    if(!e.name.endsWith('.json')||e.name.startsWith('_'))continue;
    const j=JSON.parse(fs.readFileSync(p,'utf8'));
    const root=j.root;
    if(!(root&&typeof root.label==='string'&&root.label.length))bad.push({p,keys:Object.keys(j).join(','),title:j.title});
  }
}
walk('content/visuals/mindmaps');
console.log('rootless total:',bad.length);
const byKeys={};
for(const b of bad){byKeys[b.keys]=byKeys[b.keys]||[];byKeys[b.keys].push(b.p);}
for(const [k,v] of Object.entries(byKeys)){console.log('\nKEYS:',k,'count',v.length);for(const p of v.slice(0,60))console.log('  ',p);}
fs.writeFileSync('.perch/rootless.json',JSON.stringify(bad,null,1));
