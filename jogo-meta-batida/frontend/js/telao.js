import { api, desenharPodio, desenharRanking, origem, elemento, listasPorCargo, conectarRanking, aplicarMarca, aplicarCargoFixo } from './cliente.js?v=20261203d';
const $=id=>document.getElementById(id);
const rodadaLink=new URLSearchParams(globalThis.location?.search ?? '').get('r');
let lojas=new Map(),dados=null,config=null,ocupado=false,listaEm=0,completo=false,completoEm=0,pedindoCompleto=false;
// Placar completo (por cliente): os 5 primeiros à esquerda e todos os demais à direita.
async function carregarCompleto() {
 if(!completo||pedindoCompleto)return;
 const rodadaId=dados?.rodadaId||rodadaLink||config?.rodada?.id;if(!rodadaId)return;
 pedindoCompleto=true;completoEm=performance.now();
 try {
  const r=await api('/api/ranking?'+new URLSearchParams({rodadaId}));
  const topo=r.linhas.slice(0,5),resto=r.linhas.slice(5);
  $('podio').replaceChildren(...Array.from({length:5},(_,i)=>{
   const p=topo[i],li=elemento('li',undefined,'medalha');
   li.append(elemento('span',(i+1)+'º','colocacao'),elemento('strong',p?p.nome:'Aguardando','nome-podio'),elemento('span',p?p.pontos+' pts':'—','pontos-podio'));
   if(p)li.append(elemento('span',origem(p,lojas),'loja-podio'));
   return li;
  }));
  desenharRanking($('ranking'),resto,lojas);
  if(!resto.length)$('ranking').replaceChildren(elemento('p','Os demais jogadores aparecem aqui, do 6º em diante.'));
  $('ranking').hidden=false;
 } catch {} finally {pedindoCompleto=false;}
}
const atualizarLista=listasPorCargo($('listas'),$('ranking'),()=>({rodadaId:dados?.rodadaId||rodadaLink||config?.rodada?.id,lojas}));
function renderizar() {
 if(!dados)return;
 if(!completo)desenharPodio($('podio'),dados.top,lojas);
 $('contagem').textContent=dados.liberada===false?dados.jogando+' a postos · aguardando o instrutor':dados.jogando+' jogando · '+dados.terminadas+' terminaram';
 $('situacao').textContent=config?.rodada?.id===dados.rodadaId?config.rodada.nome:dados.rodadaId?'Última rodada encerrada':'Aguarde o instrutor abrir o jogo';
}
const assinarRanking=conectarRanking({
 aoReceber:d=>{dados=d;$('status').textContent='';renderizar();if(completo){if(performance.now()-completoEm>1200)void carregarCompleto();return;}if(performance.now()-listaEm>5000){listaEm=performance.now();void atualizarLista();}},
 aoStatus:s=>{$('status').textContent=s==='SUBSCRIBED'?'':'Reconectando…';}
});
async function configurar(){
 if(ocupado)return;ocupado=true;
 try {config=await api('/api/config'+(rodadaLink?'?r='+encodeURIComponent(rodadaLink):''));lojas=new Map(config.lojas.map(l=>[l.filial,l.rotulo]));aplicarMarca(config);aplicarCargoFixo(config,{botoes:$('listas'),carregar:atualizarLista});if(Boolean(config.tenant?.placarCompleto)!==completo){completo=Boolean(config.tenant?.placarCompleto);document.body.classList.toggle('placar-completo',completo);}
  if(completo){const h=document.querySelector('.palco-ranking h2');if(h)h.textContent='Do 6º em diante';$('listas').hidden=true;void carregarCompleto();}assinarRanking(rodadaLink || config.rodada?.id || null);renderizar();if(!completo)void atualizarLista();}
 catch {$('status').textContent='Reconectando…';}
 finally {ocupado=false;}
}
setInterval(configurar,5000);void configurar();
