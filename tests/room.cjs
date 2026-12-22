// Run from the repository root with node tests/room.cjs.
// Small DOM stand-in for checking the actual inline script without a browser.
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync('docs/index.html','utf8');
function element(){
  return {style:{},children:[],firstElementChild:{},classList:{toggle(){}},setAttribute(){},
    set innerHTML(v){this.markup=v;this.children=[]},get innerHTML(){return this.markup},
    append(...items){this.children.push(...items)},prepend(item){this.children.unshift(item)},
    replaceChildren(){this.children=[]},click(){if(this.onclick)this.onclick()}};
}
const nodes=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],element()]));
const buttons=()=>[element(),element(),element()];
nodes.test.children=buttons();
const roles=buttons();
const document={getElementById:id=>nodes[id],createElement:element,querySelectorAll:s=>s==='nav button'?roles:[]};
const action=label=>nodes.prompt.children.find(el=>el.textContent?.includes(label)).click();
const checks=()=>{
 for(const linked of [true,false]){
  let daylight=true,ember=true,iris=true;
  for(const key of ['','left','right','left','day','left','right','left']){
   if(key)nodes[key].click();
   if(key==='left')ember=!ember;
   if(key==='right')iris=!iris;
   if(key==='day')daylight=!daylight;
   const open=daylight&&ember;
   assert.equal(nodes.status.textContent,[daylight?'Day':'Night','Ember '+(open?'open':'shut'),'Iris '+(daylight&&iris&&(!linked||open)?'open':'shut')].join(' · '));
  }
  roles[1].click();
  for(const name of ['Ember','Iris']){
   action('Hold '+name);nodes.left.click();action('Open the keeper');
   assert.equal(nodes.reply.textContent.includes('stayed shut'),linked);
   assert.equal(nodes.reply.textContent.includes('repeated'),name==='Ember');
   action('Rewind');
  }
  roles[2].click();action('Repeat');action('reverse test');
  assert.equal(nodes.reply.textContent.includes('claim fails'),linked);
  nodes.test.children[2].click();assert.match(nodes.verdict.textContent,/Yes/);
  nodes.reset.click();assert.equal(nodes.log.children.length,1);
 }
};
require('node:vm').runInNewContext(html.split('<script>')[1].split('</script>')[0],{document});
checks();
console.log('Passed 16 room states, archive forks, apprentice, bells and reset.');
