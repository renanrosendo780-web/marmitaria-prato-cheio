'use strict';
const LOJA = '5561982697592';
const MENU = [
 {id:'bife',nome:'Bife acebolado caseiro',marca:'Clássico da casa',descricao:'Arroz, feijão carioca, bife acebolado, batata frita e salada fresca.',precos:{P:1800,M:2200,G:2600}},
 {id:'frango',nome:'Frango grelhado ao alho',marca:'A partir de R$ 17',descricao:'Arroz, feijão tropeiro, filé de frango, purê de batata e vinagrete.',precos:{P:1700,M:2100,G:2500}},
 {id:'carne',nome:'Carne de panela com mandioca',marca:'Cozida devagar',descricao:'Arroz, feijão, carne bovina com mandioca, farofa e couve refogada.',precos:{P:1900,M:2300,G:2700}},
 {id:'feijoada',nome:'Feijoada completa da casa',marca:'Com acompanhamentos',descricao:'Arroz, feijoada, couve refogada, farofa e laranja.',precos:{P:2000,M:2400,G:2800}}
];
const SIZES={P:'Pequena (P)',M:'Média (M)',G:'Grande (G)'};
const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const dinheiro=centavos=>moeda.format(centavos/100);
const horario=new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',weekday:'short',hour:'2-digit',hourCycle:'h23'});
function statusLoja(date){
 const vals=Object.fromEntries(horario.formatToParts(date).map(p=>[p.type,p.value])),hora=Number(vals.hour);
 return vals.weekday!=='Sun'&&hora>=11&&hora<15;
}
function entrada(prato,tam,n,receber,observacao=''){
 if(!MENU.includes(prato)||!Object.hasOwn(SIZES,tam)||!Number.isInteger(n)||n<1||n>30||!['entrega','retirada'].includes(receber))throw new RangeError('Pedido inválido');
 const total=prato.precos[tam]*n;
 const obs=typeof observacao==='string'?observacao.trim().replace(/\s+/g,' ').slice(0,120):'';
 const text=['Olá! Gostaria de fazer um pedido na Marmitaria Prato Cheio.','',`${n} × ${prato.nome} · ${SIZES[tam]}`,`Valor unitário: ${dinheiro(prato.precos[tam])}`,`Total dos itens: ${dinheiro(total)}`,receber==='entrega'?'Prefiro entrega. Podem confirmar se atendem meu bairro?':'Prefiro retirada. Podem confirmar o horário e o local?',...(obs?['Observação: '+obs]:[]),'Podem confirmar a disponibilidade?'].join('\n');
 return {total,text,url:'https://wa.me/'+LOJA+'?text='+encodeURIComponent(text)};
}
if(typeof module!=='undefined')module.exports={MENU,dinheiro,statusLoja,entrada};
if(typeof document!=='undefined') iniciar();
function iniciar(){
 const menu=document.querySelector('#menu'),d=document.querySelector('#review');
 let atual=null,abridor=null;
 const records=new Map();
 function html(prato){
  return `<article class="dish" data-id="${prato.id}">
   <div class="dish-photo"><img src="assets/${prato.id}.webp" alt="Imagem ilustrativa: ${prato.nome}" loading="lazy" width="520" height="520"><span>${prato.marca}</span></div>
   <div class="dish-content"><h3 id="prato-${prato.id}" tabindex="-1">${prato.nome}</h3><p>${prato.descricao}</p>
   <div class="controls"><fieldset><legend>Tamanho</legend><div class="sizes">${Object.entries(SIZES).map(([k,v])=>`<label><input type="radio" name="tam-${prato.id}" value="${k}" ${k==='M'?'checked':''} aria-label="${v} · ${dinheiro(prato.precos[k])}"><span aria-hidden="true"><b>${k}</b>${dinheiro(prato.precos[k])}</span></label>`).join('')}</div></fieldset>
   <div><p class="qty-label">Quantidade</p><div class="quantity"><button type="button" data-qty="-1" aria-label="Diminuir quantidade" disabled>−</button><output aria-label="Quantidade" data-count>1</output><button type="button" data-qty="1" aria-label="Aumentar quantidade">+</button></div></div></div>
   <div class="dish-bottom"><div class="dish-total"><small data-unit>1 marmita</small><output aria-label="Total dos itens" data-total>${dinheiro(prato.precos.M)}</output></div><button class="button primary" type="button" data-review>Montar pedido <svg aria-hidden="true"><use href="#arrow"/></svg></button></div></div>
  </article>`;
 }
 menu.innerHTML=MENU.map(html).join('');
 const jump=document.querySelector('#menu-jump');
 const apelidos=['Bife','Frango','Carne de panela','Feijoada'];
 MENU.forEach((prato,i)=>{
  const link=document.createElement('a');
  link.href='#prato-'+prato.id;link.textContent=apelidos[i];jump.append(link);
 });
 jump.hidden=false;
 for(const prato of MENU)records.set(prato.id,{prato,tam:'M',n:1});
 function renderCard(el,x){
  el.querySelector('[data-count]').textContent=x.n;
  el.querySelector('[data-unit]').textContent=x.n===1?'1 marmita':x.n+' marmitas';
  el.querySelector('[data-total]').textContent=dinheiro(x.prato.precos[x.tam]*x.n);
  el.querySelector('[data-qty="-1"]').disabled=x.n===1;
  el.querySelector('[data-qty="1"]').disabled=x.n===30;
 }
 menu.addEventListener('change',e=>{
  if(!e.target.matches('input[type=radio]')||!Object.hasOwn(SIZES,e.target.value))return;
  const el=e.target.closest('.dish'),x=records.get(el.dataset.id);x.tam=e.target.value;renderCard(el,x);
 });
 menu.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const el=b.closest('.dish'),x=records.get(el.dataset.id);
  if(b.hasAttribute('data-qty')){
   x.n=Math.max(1,Math.min(30,x.n+Number(b.dataset.qty)));
   renderCard(el,x);
   if(b.disabled)el.querySelector(b.dataset.qty==='1'?'[data-qty="-1"]':'[data-qty="1"]').focus({preventScroll:true});
  }else if(b.hasAttribute('data-review')){
   atual={...x};abridor=b;
   document.querySelector('#fulfillment input[value=entrega]').checked=true;
   d.querySelector('#observacao').value=x.obs||'';
   d.querySelector('#fulfillment input[value=retirada]').checked=x.receber==='retirada';
   renderReview();d.showModal();
  }
 });
 function renderReview(){
  if(!atual)return;
  const receber=d.querySelector('input[name=receber]:checked').value;
  const observacao=d.querySelector('#observacao').value;
  Object.assign(records.get(atual.prato.id),{receber,obs:observacao});
  const pedido=entrada(atual.prato,atual.tam,atual.n,receber,observacao);
  d.querySelector('#review-dish').textContent=atual.prato.nome;
  d.querySelector('#review-count').textContent=atual.tam+' · '+atual.n+(atual.n===1?' marmita':' marmitas');
  d.querySelector('#review-total').textContent=dinheiro(pedido.total);
  d.querySelector('#review-note').textContent=receber==='entrega'?'Entrega grátis nas áreas atendidas. Confirme se seu bairro é atendido.':'Combine o horário e o local da retirada com a loja.';
  d.querySelector('#message').textContent=pedido.text;
  d.querySelector('#send').href=pedido.url;
  d.querySelector('#copy-status').textContent='';
 }
 d.querySelector('#fulfillment').addEventListener('change',renderReview);
 d.querySelector('#observacao').addEventListener('input',renderReview);
 d.addEventListener('close',()=>{ if(abridor)abridor.focus({preventScroll:true});abridor=null;atual=null;d.querySelector('.message').open=false;d.querySelector('.order-extra').open=false; });
 d.querySelector('#copy').addEventListener('click',async()=>{
  const content=d.querySelector('#message'),feedback=d.querySelector('#copy-status');
  try{await navigator.clipboard.writeText(content.textContent);feedback.textContent='Mensagem copiada.';}
  catch{const selection=window.getSelection();if(selection){const r=document.createRange();r.selectNodeContents(content);selection.removeAllRanges();selection.addRange(r);}feedback.textContent='Não consegui copiar automaticamente. Pressione e segure o texto para copiar.';}
 });
 const status=document.querySelector('#open-status');
 const update=()=>{status.textContent=statusLoja(new Date())?'Dentro do horário de atendimento':'Fora do horário de atendimento';};
 update();window.setInterval(update,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
 const model=document.querySelector('#box-model');let step=0;
 document.querySelector('#rotate').addEventListener('click',()=>{step=(step+1)%8;model.dataset.turn=String(step);document.querySelector('#spin-status').textContent='Embalagem girada: '+(step*45)+' graus.';});
}
