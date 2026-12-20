const fs=require('fs'),path=require('path');
function cnt(n){return 1+(n.children||[]).reduce((a,c)=>a+cnt(c),0);}
const rows=[];
function walk(d){
  for(const e of fs.readdirSync(d,{withFileTypes:true})){
    const p=path.join(d,e.name);
    if(e.isDirectory()){walk(p);continue;}
    if(!e.name.endsWith('.json')||e.name.startsWith('_'))continue;
    const rel=p.replace(/\\/g,'/').split('/'); // content,visuals,mindmaps,class,subject,unit,file
    const [ , , ,cls,subj,unit,file]=rel;
    let j;try{j=JSON.parse(fs.readFileSync(p,'utf8'));}catch(err){rows.push({p,err:'parse'});continue;}
    const root=j.root&&typeof j.root==='object'?j.root:null;
    const okRoot=!!(root&&typeof root.label==='string'&&root.label.length>0);
    rows.push({cls,subj,unit,file,hasRoot:okRoot,nodes:okRoot?cnt(root):0,title:j.title||'',source:j.source||'',notes:Array.isArray(j.notes)?j.notes.length:0});
  }
}
walk('content/visuals/mindmaps');
const bad=rows.filter(r=>!r.hasRoot);
const ok=rows.filter(r=>r.hasRoot);
console.log('total json:',rows.length,'| usable roots:',ok.length,'| NO usable root:',bad.length);
console.log('--- files without usable root ---');
for(const r of bad)console.log(r.cls,r.subj,r.unit,r.file,'| title:',r.title||'(none)','| keys-hint:',r.err||'no-root-key');
console.log('--- node count stats (usable) ---');
const ns=ok.map(r=>r.nodes).sort((a,b)=>a-b);
console.log('min',ns[0],'median',ns[Math.floor(ns.length/2)],'max',ns[ns.length-1]);
const thin=ok.filter(r=>r.nodes<8);
console.log('thin (<8 nodes):',thin.length);
for(const r of thin.slice(0,40))console.log(' ',r.cls,r.subj,r.unit,r.file,'nodes='+r.nodes,'title:',r.title);
fs.writeFileSync('.perch/mindmap-audit.json',JSON.stringify(rows,null,1));
