const fs=require('fs');
const dir='content/visuals/mindmaps/class-11/physics/thermodynamics';
for(const f of fs.readdirSync(dir)){
  const j=JSON.parse(fs.readFileSync(dir+'/'+f,'utf8'));
  const cnt=(n)=>1+(n.children||[]).reduce((a,c)=>a+cnt(c),0);
  console.log(f, '| title:', j.title||j.mapTitle||'(none)', '| source:', j.source, '| nodes:', j.root?cnt(j.root):'no-root', '| topicSlug:', j.topicSlug||'(none)');
}
