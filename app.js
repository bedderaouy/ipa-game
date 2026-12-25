// Shared by the three games: storage, sounds, pixel drawing, and the round engine for games 2 and 3.
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const mem={get(k,d){try{return JSON.parse(localStorage.getItem('rtw3-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('rtw3-'+k,JSON.stringify(v))}catch{}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)');let sound=mem.get('sound',true),actx;
const beep=(...ns)=>{if(!sound)return;try{actx??=new AudioContext();actx.resume();ns.forEach(([fr,at,du=.09,ty='square'])=>{const o=actx.createOscillator(),v=actx.createGain(),t=actx.currentTime+at;o.type=ty;o.frequency.value=fr;v.gain.setValueAtTime(.05,t);v.gain.setValueAtTime(0,t+du);o.connect(v).connect(actx.destination);o.start(t);o.stop(t+du+.02)})}catch{}};
const FX={ok:()=>beep([523,0],[659,.09],[784,.18]),no:()=>beep([233,0,.12],[175,.13,.2]),tick:()=>beep([440,0,.04]),drum:()=>beep([110,0,.09,'triangle'],[70,.04,.12,'triangle'],[150,0,.03]),win:()=>beep([523,0],[523,.1],[523,.2],[698,.3,.25],[784,.57,.1],[1047,.68,.4]),flat:()=>beep([392,0,.2],[330,.22,.2],[262,.44,.5])};
let au;const say=(id,after=0)=>{if(au)au.pause();const s=self.AUD?.[id];if(!s)return;const a=au=new Audio(s);setTimeout(()=>{if(au===a)a.play().catch(()=>{})},after)};
const shuffle=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const PAL={k:'#1a1c2c',p:'#5d275d',r:'#b13e53',R:'#ef4056',o:'#ef7d57',y:'#ffcd75',l:'#a7f070',g:'#38b764',t:'#257179',b:'#29366f',B:'#3b5dc9',s:'#41a6f6',c:'#73eff7',w:'#f4f4f4',G:'#94b0c2',d:'#566c86',D:'#333c57',n:'#e0a070',m:'#a8683f',M:'#6b3f2a',K:'#f29a9a'};
// A small canvas scaled up. draw(p) gets rectangle, sprite and polygon tools in a w × h space centred on it.
function pixels(cv,w,h,draw,maxH=999){const x=cv.getContext('2d'),p={f:0,W:w,O:0,x};const col=c=>PAL[c]||c;
 p.R=(a,b,ww,hh,c)=>{x.fillStyle=col(c);x.fillRect(Math.round(a)+p.O,Math.round(b),ww,hh)};p.full=(y,hh,c)=>{x.fillStyle=col(c);x.fillRect(0,y,p.W,hh)};
 p.M=(rows,a,b)=>rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(PAL[c])p.R(a+i,b+j,1,1,c)}));
 p.poly=(pts,c)=>{x.fillStyle=col(c);const ys=pts.map(q=>q[1]);for(let y=Math.floor(Math.min(...ys));y<Math.max(...ys);y++){const m=y+.5,xs=[];pts.forEach(([a,b],i)=>{const [e,g]=pts[(i+1)%pts.length];if((b<=m)!==(g<=m))xs.push(a+(m-b)/(g-b)*(e-a))});xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const s=Math.round(xs[i]),t=Math.round(xs[i+1]);if(t>s)x.fillRect(s+p.O,y,t-s,1)}}};
 p.go=()=>{x.clearRect(0,0,p.W,h);draw(p)};
 const size=()=>{const cw=cv.parentElement.clientWidth;if(!cw)return;const d=devicePixelRatio||1,k=Math.max(1,Math.floor(Math.min(cw*d/w,maxH*d/h)));p.W=Math.ceil(cw*d/k);p.O=(p.W-w)>>1;p.k=k/d;cv.width=p.W;cv.height=h;cv.style.width=p.W*k/d+'px';cv.style.height=h*k/d+'px';p.go()};
 new ResizeObserver(size).observe(cv.parentElement);setInterval(()=>{if(document.hidden||calm.matches||!cv.offsetParent)return;p.f++;p.go()},150);return p}
const GOOSE=['...www......','..wwkw......','oowwww......','..wwww......','...www......','...www....w.','...wwwwwwww.','..wwwwwwwww.','..wwwGGGGww.','..wwwwGGGw..','...wwwwww...','....o..o....','...oo.oo....'];
// Puts anything written between slashes in the phonetic font.
const ipaText=(e,t)=>{e.replaceChildren(...t.split(/(\/[^\/]+\/)/).filter(Boolean).map(x=>/^\/.+\/$/.test(x)?el('span','ipa',x):x));return e};
// Round engine. A level is {name,ask,n,pool,run(q,api)}; api.bad(text), api.ok(text,item), api.hear(id).
function engine({key,levels,life,scene,lines}){
 let L=0,qs=[],i=0,cell=5,miss=0,weak=[],done=true,seen=false;const stars=mem.get(key,{});
 const row=n=>{const d=el('span','st');for(let k=0;k<3;k++)d.append(el('i',k<n?'on':''));d.setAttribute('role','img');d.setAttribute('aria-label',`${n} of 3 stars`);return d};
 const show=v=>{for(const s of['menu','play','end'])$(s).hidden=s!==v;$('cells').hidden=v!=='play';scrollTo(0,0)};
 const cells=()=>{$('cells').replaceChildren(...Array.from({length:5},(_,k)=>el('i',k<cell?'':'off')));$('cells').classList.toggle('low',cell<2);$('cells').setAttribute('aria-label',`${life}: ${cell} of 5`)};
 const say2=(c,t)=>{$('msg').className='msg '+c;ipaText($('msg'),t)};
 const menu=()=>{done=true;if(au)au.pause();$('fall')?.replaceChildren();$('lv').replaceChildren(...levels.map((l,k)=>{const b=el('button');b.id='level'+(k+1);b.append(el('span','',l.name),row(stars[k]||0));b.onclick=()=>{FX.tick();start(k)};return b}));$('tot').textContent=`${total()} of ${levels.length*3} stars`;show('menu');scene('menu')};
 const total=()=>levels.reduce((a,_,k)=>a+(stars[k]||0),0);
 const start=k=>{L=k;qs=shuffle(levels[k].pool).slice(0,levels[k].n);i=0;cell=5;miss=0;weak=[];show('play');ask()};
 const ask=()=>{done=false;seen=false;const l=levels[L],q=qs[i];cells();$('num').textContent=`${i+1} of ${qs.length}`;$('act').replaceChildren();$('q').replaceChildren();say2('','');$('nx').hidden=true;$('ask').textContent=l.ask;scene('ask',q,L);l.run(q,api)};
 const api={hear(id){const b=el('button','','Hear it');b.id='hear';b.onclick=()=>say(id);return b},step(t){$('ask').textContent=t},note(t){say2('',t)},get over(){return done},
  bad(t,item){if(done)return;miss++;cell--;cells();FX.no();if(item&&!seen){weak.push(item);seen=true}say2('bad',t);if(cell<=0){done=true;$('nx').hidden=false;$('nx').textContent='Next';$('act').querySelectorAll('button').forEach(b=>b.disabled=true);$('nx').onclick=()=>finish(false)}},
  ok(t,id){if(done)return;done=true;FX.ok();if(id&&sound)say(id,350);say2('good',t);scene('right',qs[i],L,i);fin()},
  skip(t){done=true;fin()}};
 const fin=()=>{$('nx').hidden=false;$('nx').textContent=i+1<qs.length?'Next':'Finish';$('nx').onclick=()=>{FX.tick();if(cell<=0)return finish(false);if(++i<qs.length)ask();else finish(true)};$('nx').focus({preventScroll:true});$('nx').scrollIntoView({block:'nearest'})};
 const finish=won=>{if(au)au.pause();const s=won?miss<2?3:miss<4?2:1:0;if(s>(stars[L]||0)){stars[L]=s;mem.set(key,stars)}show('end');scene(won?'win':'lose',null,L);won?FX.win():FX.flat();$('et').textContent=won?'Level complete':`${life} empty`;$('es').replaceChildren(row(s));$('el').textContent=won?lines[L]:'Five mistakes. Look at the list, and try again.';
  $('rev').replaceChildren(...weak.map(t=>ipaText(el('li'),t)));$('rh').hidden=!weak.length;$('cp').textContent='';$('again').onclick=()=>start(L);$('on').hidden=!won||L+1>=levels.length;$('on').onclick=()=>start(L+1)};
 $('back').onclick=menu;$('stop').onclick=()=>$('menu').hidden?menu():location.assign('index.html');
 $('name').value=mem.get('name','');$('name').oninput=e=>mem.set('name',e.target.value);
 $('copy').onclick=async()=>{const n=$('name').value.trim(),t=`${n?n+'. ':''}${document.title}: ${total()} of ${levels.length*3} stars.`;try{await navigator.clipboard.writeText(t);$('cp').textContent='Copied. Paste it in a message to your teacher.'}catch{$('cp').textContent=t}};
 const mute=()=>{$('snd').textContent=sound?'Sound on':'Sound off';$('snd').setAttribute('aria-pressed',sound)};$('snd').onclick=()=>{sound=!sound;mem.set('sound',sound);if(!sound&&au)au.pause();mute()};mute();menu();
 return{start,menu}}
