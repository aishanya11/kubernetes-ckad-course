import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const script = readFileSync(new URL('../assets/analytics.js',import.meta.url),'utf8');
function visit(choice,globalPrivacyControl=false, origin='https://cloudpreflight.com',setup=()=>{}) {
  const tags = [];
  let panel;
  const main = {append(el){panel=el},prepend(el){panel=el}};
  const context = {
    window:{}, navigator:{globalPrivacyControl}, URL,
    location:{origin,pathname:'/1-3.html',search:'?private',reload(){context.reloaded=true}},
    localStorage:{getItem:()=>choice,setItem(k,v){choice=v}},
    document:{
      referrer:'https://example.org/private?q=1',head:{append(el){tags.push(el)}},
      querySelector:()=>main,getElementById:()=>panel,
      createElement:()=>({style:{},focus(){},setAttribute(){},append(){},replaceChildren(...items){this.items=items}})
    }
  };
  setup(context);
  runInNewContext(script,context);
  return {tags,context,click:label=>panel.items.find(el=>el.textContent===label).onclick()};
}
test('No tracking before choice, on decline, GPC or preview',()=>{
  const page=visit();
  assert.equal(page.tags.length,0);
  page.click('Decline');
  for(const p of [page,visit('no'),visit('yes',true),visit('yes',false,'http://localhost')])assert.equal(p.tags.length,0);
});
test('Opt in once, omit private URL parts and allow withdrawal',()=>{
  const {tags,context,click}=visit();
  click('Allow');
  click('Analytics settings');click('Allow');
  assert.equal(tags.length,1);
  const [,id,config]=context.window.dataLayer[2];
  assert.equal(id,'G-C3S4YPHBR2');
  assert.equal(config.page_referrer,'https://example.org');
  assert.equal(config.page_location,'https://cloudpreflight.com/1-3.html');
  click('Analytics settings');click('Decline');
  assert.equal(context.window['ga-disable-'+id],true);
  assert.ok(context.reloaded);
  assert.equal(visit('yes').tags.length,1);
});
test('Only adjacent measured pages count as progress, hidden wrap-ups do not count',()=>{
  for (const previous of ['1-2.html','1-1.html',null]) {
    let hidden=true, notify;
    const {context}=visit('yes',false,undefined,c=>{
      c.window.course={pages:['1-1.html','1-2.html','1-3.html']};
      c.sessionStorage={getItem:()=>previous,removeItem(){},setItem(){}};
      c.document.referrer=c.location.origin+'/1-2.html?private';
      c.document.getElementById=k=>k==='cnt'?{textContent:'Wrap-up',closest:()=>hidden}:null;
      c.MutationObserver=class {
        constructor(fn){notify=fn}
        observe(){}
        disconnect(){notify=()=>{}}
      };
    });
    const events=()=>Array.from(context.window.dataLayer.slice(3)).map(args=>args[1]);
    const expected=previous==='1-2.html'?['lesson_1_2_next','lesson_1_3_open']:['lesson_1_3_open'];
    assert.deepEqual(events(),expected);
    hidden=false;notify();notify();
    assert.deepEqual(events(),[...expected,'lesson_1_3_end']);
  }
});
