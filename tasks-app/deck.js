(function(){
  const stage=document.getElementById('stage');
  const slides=[...stage.querySelectorAll('.slide')];
  const bar=document.getElementById('progress');
  const TOTAL=slides.length;
  let i=0;

  // keep paths, @mentions and /commands left-to-right inside Hebrew text
  const TOKEN=/(@?(?:[A-Za-z0-9_.][A-Za-z0-9_.\-]*)?\/[A-Za-z0-9_.\-\/]*|@[A-Za-z0-9_.][A-Za-z0-9_.\-\/]*)/g;
  const walker=document.createTreeWalker(stage,NodeFilter.SHOW_TEXT,{acceptNode:n=>
    n.parentElement.closest('code,.en,script,style,svg,.code:not(.he)')||!new RegExp(TOKEN.source).test(n.data)
      ?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const hits=[]; while(walker.nextNode())hits.push(walker.currentNode);
  hits.forEach(n=>{
    const frag=document.createDocumentFragment();
    n.data.split(TOKEN).forEach((part,k)=>{
      if(!part)return;
      if(k%2){const s=document.createElement('span');s.className='en';s.dir='ltr';s.textContent=part;frag.appendChild(s)}
      else frag.appendChild(document.createTextNode(part));
    });
    n.replaceWith(frag);
  });

  slides.forEach((s,n)=>{
    const f=document.createElement('div'); f.className='foot';
    f.innerHTML='<span>Claude Code · אפליקציית משימות</span><span dir="ltr">'+(n+1)+' / '+TOTAL+'</span>';
    s.appendChild(f);
  });

  function fit(){
    const k=Math.min(innerWidth/1600, innerHeight/900);
    stage.style.transform='translate(-50%,-50%) scale('+k+')';
  }
  function advance(){
    const hidden=slides[i].querySelector('.reveal:not(.shown)');
    if(hidden){hidden.classList.add('shown');return}
    go(i+1);
  }
  stage.addEventListener('click',e=>{
    if(e.target.closest('button,a,.opt,.fc,.copy,.timer,[data-poll],[data-quiz]'))return;
    const hidden=slides[i].querySelector('.reveal:not(.shown)');
    if(hidden)hidden.classList.add('shown');
  });

  const notesBox=document.getElementById('notesbox');
  function showNotes(){
    const n=slides[i].querySelector('.notes');
    notesBox.innerHTML=n?n.innerHTML:'<p>אין הערות לשקף הזה.</p>';
  }
  function go(n){
    const i0=i;
    i=Math.max(0,Math.min(slides.length-1,n));
    const back=n<i0;
    slides.forEach((s,k)=>s.classList.toggle('active',k===i));
    slides[i].querySelectorAll('.reveal').forEach(el=>el.classList.toggle('shown',back));
    const acc=getComputedStyle(slides[i]).getPropertyValue('--acc');
    bar.style.width=((i+1)/TOTAL*100)+'%'; bar.style.background=acc;
    try{history.replaceState(null,'','#'+(i+1))}catch(e){}
    showNotes();
  }
  function toggleNotes(){notesBox.hidden=!notesBox.hidden}
  function toggleFs(){
    try{
      const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
      if(p&&p.catch)p.catch(()=>{});
    }catch(e){}
  }

  addEventListener('resize',fit);
  addEventListener('keydown',e=>{
    if(['ArrowRight','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();advance()}
    else if(['ArrowLeft','PageUp','Backspace'].includes(e.key)){e.preventDefault();go(i-1)}
    else if(e.key==='Home')go(0);
    else if(e.key==='End')go(slides.length-1);
    else if(e.key==='f'||e.key==='F')toggleFs();
    else if(e.key==='n'||e.key==='N'||e.key==='p'||e.key==='P')toggleNotes();
  });
  document.getElementById('next').onclick=advance;
  document.getElementById('prev').onclick=()=>go(i-1);
  document.getElementById('fs').onclick=toggleFs;
  document.getElementById('nb').onclick=toggleNotes;

  stage.querySelectorAll('.fc').forEach(c=>c.addEventListener('click',()=>c.classList.toggle('flipped')));

  stage.querySelectorAll('[data-quiz]').forEach(box=>{
    const ex=box.parentElement.querySelector('.explain');
    box.querySelectorAll('.opt').forEach(b=>b.addEventListener('click',()=>{
      if(box.dataset.done)return; box.dataset.done=1;
      box.querySelectorAll('.opt').forEach(o=>{if(o.hasAttribute('data-correct'))o.classList.add('right')});
      if(!b.hasAttribute('data-correct'))b.classList.add('wrong');
      ex&&ex.classList.add('show');
    }));
  });
  stage.querySelectorAll('[data-poll]').forEach(box=>{
    const ex=box.parentElement.querySelector('.explain');
    box.querySelectorAll('.opt').forEach(b=>b.addEventListener('click',()=>{
      box.querySelectorAll('.opt').forEach(o=>o.classList.remove('right'));
      b.classList.add('right'); ex&&ex.classList.add('show');
    }));
  });

  stage.querySelectorAll('.copy').forEach(btn=>btn.addEventListener('click',e=>{
    e.stopPropagation();
    const txt=btn.parentElement.innerText.replace(btn.innerText,'').trim();
    const ok=()=>{btn.textContent='הועתק ✓';btn.classList.add('done');
      setTimeout(()=>{btn.textContent='העתק';btn.classList.remove('done')},1500)};
    try{navigator.clipboard.writeText(txt).then(ok,()=>{btn.textContent='סמנו והעתיקו ידנית'})}
    catch(err){btn.textContent='סמנו והעתיקו ידנית'}
  }));

  stage.querySelectorAll('.timer').forEach(t=>{
    let left=null,h=null;
    t.style.cursor='pointer';
    t.addEventListener('click',()=>{
      if(left===null){const [m,s]=t.textContent.split(':');left=+m*60+ +s}
      if(h){clearInterval(h);h=null;return}
      h=setInterval(()=>{left=Math.max(0,left-1);
        t.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
        if(!left){clearInterval(h);t.style.background='var(--red)'}},1000);
    });
  });

  fit();
  const h=parseInt(location.hash.slice(1));
  go((h||1)-1);
})();
