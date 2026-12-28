const CSV='https://docs.google.com/spreadsheets/d/e/2PACX-1vQcK_0NeFjn1-_aV1c9o4rFVDr7VvhYIBnwqTwsW0yY64x2sSErdTIeLOWLqI-2I3ZMvAx-ZoCmWtZE/pub?gid=1674447448&single=true&output=csv';
const T={
 en:{used:'Used',title:'INVENTORY',sub:'STOCK CATALOG',q:'Search by name or SKU...',all:'All',sneakers:'Sneakers',clothing:'Clothing',acc:'Accessories',size:'All sizes',def:'Default',low:'Lowest price',high:'Highest price',one:'product',many:'products',stock:'in stock',load:'Loading...',none:'No products found.',err:'Error loading stock. Please try again later and let me know via WhatsApp, thanks.'},
 pt:{used:'Usado',title:'INVENTÁRIO',sub:'CATÁLOGO DE STOCK',q:'Pesquisar por nome ou SKU...',all:'Todos',sneakers:'Sapatilhas',clothing:'Vestuário',acc:'Acessórios',size:'Todos os tamanhos',def:'Predefinição',low:'Preço crescente',high:'Preço decrescente',one:'produto',many:'produtos',stock:'em stock',load:'A carregar...',none:'Nenhum produto encontrado.',err:'Erro ao carregar o stock. Tenta novamente mais tarde e avisa-me pelo WhatsApp, obrigado.'}
};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let lang=navigator.language.startsWith('pt')?'pt':'en',cat='all',items=[],state='load';
function num(v){
  let s=String(v||'').replace(/[^\d.,]/g,'');
  const d=Math.max(s.lastIndexOf(','),s.lastIndexOf('.'));
  if(d>-1&&s.length-d<=3)s=s.slice(0,d).replace(/[.,]/g,'')+'.'+s.slice(d+1);
  else s=s.replace(/[.,]/g,'');
  return parseFloat(s)||0;
}
const money=n=>n?(lang==='pt'?n.toFixed(2).replace('.',','):n.toFixed(2))+' €':'N/A';
const sz=s=>s.replace(',','.').toUpperCase();
const kind=s=>/^(XXS|XS|S|M|L|XL|XXL)$/i.test(s)?'clothing':/^\d/.test(s)?'sneakers':'acc';
function group(rows){
  const g={};
  for(const r of rows){
    if(!r.Name||!r.Size||/consign|hold|hide/i.test(r.notes||''))continue;
    const sku=r.SKU&&r.SKU!=='-'?r.SKU:'';
    const used=/\b(used|usado)\b/i.test(r.notes||'');
    const p=g[r.Name+'|'+sku+'|'+used]??={used,name:r.Name,sku,img:(r.image_url||'').replace('/view?usp=sharing','/uc?export=view'),price:num(r['Price + ship']),retail:num(r.Retail),cat:kind(r.Size),sizes:{}};
    p.sizes[sz(r.Size)]=(p.sizes[sz(r.Size)]||0)+1;
  }
  return Object.values(g);
}
const order=(a,b)=>parseFloat(a)-parseFloat(b)||a.localeCompare(b);
function options(el,list){const v=el.value;el.innerHTML=list.map(([k,n])=>`<option value="${esc(k)}">${esc(n)}</option>`).join('');el.value=v;if(el.selectedIndex<0)el.selectedIndex=0}
function labels(){
  const t=T[lang];document.documentElement.lang=lang;
  $('title').textContent=t.title;
  $('ship').textContent=lang==='pt'?'Os preços não incluem portes de envio.':'Prices do not include shipping.';
  $('top').ariaLabel=lang==='pt'?'Voltar ao topo':'Back to top';$('sub').textContent=t.sub;$('q').placeholder=t.q;
  document.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lang));
  options($('sort'),[['def',t.def],['low',t.low],['high',t.high]]);
  options($('size'),[['',t.size],...[...new Set(items.flatMap(p=>Object.keys(p.sizes)))].sort(order).map(s=>[s,s])]);
  render();
}
function render(){
  $('grid').dataset.state=state;
  const t=T[lang],q=$('q').value.trim().toLowerCase(),size=$('size').value,s=$('sort').value;
  $('cats').innerHTML=['all','sneakers','clothing','acc'].map(c=>`<button class="pill" data-c="${c}" aria-pressed="${c===cat}">${t[c]}</button>`).join('');
  const list=items.filter(p=>(cat==='all'||p.cat===cat)&&(!size||p.sizes[size])&&(p.name+' '+p.sku).toLowerCase().includes(q));
  if(s!=='def')list.sort((a,b)=>s==='low'?a.price-b.price:b.price-a.price);
  if(state!=='ok'){$('count').textContent=t[state];$('grid').innerHTML='';return}
  $('count').textContent=list.length?`${list.length} ${list.length===1?t.one:t.many}`:t.none;
  const shoe='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2 17V9l4 1.5 3-3 5 5c3 1.5 8 1 8 4.5v1H2zM2 15h13"/></svg>';
  const svg=d=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
  const shirt=svg('M8 3 2 6l2 5 3-1v11h10V10l3 1 2-5-6-3a4 4 0 0 1-8 0Z'),bag=svg('M5 8h14l2 13H3zM8 10V7a4 4 0 0 1 8 0v3');
  const card=p=>`<article>
    <span class="tag">${t[p.cat]}</span>
    <img class="ph" loading="lazy" src="${esc(p.img)}" alt="${esc(p.name)}">
    <div class="b">
      <div><div class="m">${p.sku?esc(p.sku):''}</div><h2>${esc(p.name)}</h2>${p.used?`<span class="used">↻ ${t.used}</span>`:''}</div>
      <div class="r">${Object.keys(p.sizes).sort(order).map(k=>`<span class="sz">${esc(k)}${p.sizes[k]>1?' ×'+p.sizes[k]:''}</span>`).join('')}</div>
      <footer><div><span class="p">${money(p.price)}</span>${p.retail>p.price?`<del>${money(p.retail)}</del>`:''}</div>
      <span class="st">● ${Object.values(p.sizes).reduce((a,b)=>a+b,0)} ${t.stock}</span></footer>
    </div></article>`;
  $('grid').innerHTML=['sneakers','clothing','acc'].map(c=>{const l=list.filter(p=>p.cat===c);return l.length?`<div class="sec"><i>${{sneakers:shoe,clothing:shirt,acc:bag}[c]}</i><h3>${t[c]}</h3><span>${l.length} ${lang==='pt'?(l.length===1?'artigo':'artigos'):(l.length===1?'item':'items')}</span><hr></div>`+l.map(card).join(''):''}).join('');
}
$('q').oninput=$('size').onchange=$('sort').onchange=render;
document.addEventListener('click',e=>{
  if(e.target.dataset.l){lang=e.target.dataset.l;labels()}
  if(e.target.dataset.c){
    cat=e.target.dataset.c;$('grid').classList.remove('in');render();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('grid').animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});
  }
  if(e.target.classList.contains('ph')){$('big').src=e.target.src;$('zoom').showModal()}
});
labels();
addEventListener('scroll',()=>$('top').hidden=scrollY<400,{passive:true});
fetch(CSV).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(text=>{
  items=group(Papa.parse(text,{header:true,skipEmptyLines:true,transform:v=>v.trim()}).data);
  state='ok';labels();$('grid').classList.add('in');setTimeout(()=>$('grid').classList.remove('in'),1600);
}).catch(e=>{console.error(e);state='err';render()});
