const fs=require('fs'),path=require('path');
// 1) sample shapes of rootless files
const dirs=[
 'content/visuals/mindmaps/class-11/biology/ecology',
 'content/visuals/mindmaps/class-11/physics/kinematics',
 'content/visuals/mindmaps/class-11/mathematics/algebra',
];
for(const d of dirs){
  for(const f of fs.readdirSync(d).filter(x=>x.endsWith('.json')&&!x.startsWith('_')).slice(0,3)){
    const j=JSON.parse(fs.readFileSync(path.join(d,f),'utf8'));
    console.log('===',d.split('/').slice(-2).join('/'),'/',f);
    console.log('  keys:',Object.keys(j).join(','));
    const first=Object.keys(j)[0];
    if(j.root)console.log('  root:',JSON.stringify(j.root).slice(0,140));
    else console.log('  sample:',JSON.stringify(j).slice(0,200));
  }
}
