import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { icone } from './icones.mjs';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dataBR = (d) => new Date(d).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
// O ?v= muda quando o arquivo muda, para o navegador não usar versão antiga.
const versao = (f) => createHash('sha1').update(readFileSync(new URL(`../publico/${f}`, import.meta.url))).digest('hex').slice(0, 8);
const externo = 'target="_blank" rel="sponsored nofollow noopener"';

function card(o, cat) {
  const nomeLoja = o.loja === 'Loja' ? '' : o.loja;
  return `<li class="card" data-id="${o.id}" data-hora="${Date.parse(o.data)}" data-preco="${o.preco ?? ''}" data-desconto="${o.desconto ?? 0}">
  <div class="foto${o.foto ? '' : ' sem-foto'}">
    ${o.foto ? `<img src="${esc(o.foto)}" alt="" loading="lazy" decoding="async">` : icone(cat.icone)}
    ${o.desconto ? `<span class="desconto">-${o.desconto}%</span>` : ''}
  </div>
  <div class="corpo">
    <p class="meta">${nomeLoja ? `<span class="loja">${esc(nomeLoja)}</span>` : ''}<time datetime="${esc(o.data)}">${dataBR(o.data)}</time></p>
    <h3><a class="link-oferta" href="${esc(o.link)}" ${externo}>${esc(o.titulo)}</a></h3>
    ${o.nota ? `<p class="nota"><span aria-hidden="true">★</span> ${o.nota.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}<span class="sr"> de 5 na loja</span></p>` : ''}
    <div class="valores">
      ${o.precoAntigo ? `<p class="antigo"><span class="sr">Antes </span><s>${reais(o.precoAntigo)}</s></p>` : o.aPartirDe ? '<p class="antigo">a partir de</p>' : ''}
      ${o.preco !== null ? `<p class="etiqueta">${reais(o.preco)}</p>` : ''}
      ${o.soComCupom ? '<p class="com-cupom">usando o cupom</p>' : o.precoComCupom ? `<p class="com-cupom"><strong>${reais(o.precoComCupom)}</strong> com cupom</p>` : ''}
      ${o.regras.map((r) => `<p class="regra">${esc(r)}</p>`).join('')}
      ${o.freteGratis ? '<p class="frete">Frete grátis</p>' : ''}
    </div>
    ${o.cupons.map((c) => `<button class="cupom" type="button" data-cupom="${esc(c)}" aria-label="Copiar cupom ${esc(c)}"><span>${esc(c)}</span>${icone('copy')}</button>`).join('')}
    ${o.resgate ? `<a class="cupom" href="${esc(o.resgate)}" ${externo}><span>Resgatar cupom</span>${icone('ticket-percent')}</a>` : ''}
    ${o.maisLinks.length ? `<details class="mais"><summary>Mais ${o.maisLinks.length} ${o.maisLinks.length > 1 ? 'links' : 'link'}</summary><ul>${o.maisLinks.map((l) => `<li><a href="${esc(l.url)}" ${externo}>${esc(l.rotulo)}</a></li>`).join('')}</ul></details>` : ''}
    <span class="pegar" aria-hidden="true">${o.categoria === 'cupons' ? 'Usar cupom' : o.preco === null ? 'Ver preço' : 'Pegar oferta'}</span>
  </div>
</li>`;
}

export function pagina({ config, ofertas, categorias, demo, url }) {
  // A categoria com a oferta mais nova aparece primeiro; "outros" fica no fim.
  const secoes = categorias
    .map((c) => ({ ...c, ofertas: ofertas.filter((o) => o.categoria === c.id) }))
    .filter((c) => c.ofertas.length)
    .sort((a, b) => (a.id === 'outros') - (b.id === 'outros') || b.ofertas[0].id - a.ofertas[0].id);
  const base = url ? url.replace(/\/?$/, '/') : '';
  const descricao = 'Achadinhos e promoções do dia separados por categoria, com preço, cupom e link direto para a loja.';
  const n = ofertas.length;
  const destaques = ofertas.filter((o) => o.desconto >= 20).sort((a, b) => b.desconto - a.desconto || b.id - a.id).slice(0, 10);

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(config.nome)} | Achadinhos do dia</title>
<meta name="description" content="${descricao}">
<meta name="theme-color" content="#1e1a16">
${demo ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(config.nome)}">
<meta property="og:description" content="${descricao}">
${base ? `<meta property="og:url" content="${esc(base)}"><meta property="og:image" content="${esc(base)}avatar-perfil.png"><link rel="canonical" href="${esc(base)}">` : ''}
<link rel="icon" href="simbolo-192.png">
<link rel="apple-touch-icon" href="simbolo-512.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700..800&family=Inter:wght@400..800&display=swap">
<link rel="stylesheet" href="estilo.css?v=${versao('estilo.css')}">
<script src="app.js?v=${versao('app.js')}" defer></script>
</head>
<body>
<a class="pular" href="#ofertas">Ir para as ofertas</a>
${demo ? '<p class="aviso-demo">Página de demonstração: produtos, preços e cupons são fictícios.</p>' : ''}
<header class="topo">
  <div class="largura topo-linha">
    <a class="marca" href="#tudo"><img src="avatar-96.png" alt="" width="44" height="44"><span>O Garimpeiro <em>de Ofertas</em></span></a>
    <a class="botao-vip" href="${esc(config.linkGrupo)}" target="_blank" rel="noopener">${icone('message-circle')}<span>Entrar no grupo <span class="some-celular">VIP</span></span></a>
  </div>
  <div class="largura abertura">
    <div>
      <p class="selo">Achados do dia</p>
      <h1>Garimpei <span>pra você</span></h1>
      <p id="resumo">${n ? `${n} ${n > 1 ? 'achados' : 'achado'} da Shopee e outras lojas, com preço, cupom e link direto. O último chegou <time datetime="${esc(ofertas[0].data)}">em ${dataBR(ofertas[0].data)}</time>.` : 'Os achados de hoje aparecem aqui assim que saírem.'}</p>
      <label class="busca">${icone('search')}<span class="sr">Buscar oferta</span><input id="busca" type="search" placeholder="O que você procura?" autocomplete="off"></label>
    </div>
    <img class="avatar" src="avatar-pepita.png" alt="O Garimpeiro, de capacete amarelo, segurando uma pepita de ouro" width="480" height="620">
  </div>
</header>
${n ? `<nav class="categorias" aria-label="Categorias"><div class="largura trilho">
  <a href="#tudo" aria-current="true">${icone('layout-grid')}Tudo <b>${n}</b></a>
  ${secoes.map((c) => `<a href="#${c.id}">${icone(c.icone)}${c.nome} <b>${c.ofertas.length}</b></a>`).join('\n  ')}
</div></nav>` : ''}
<main id="ofertas" class="largura" tabindex="-1">
  ${n ? `<section class="atalhos" aria-labelledby="t-atalhos">
  <h2 id="t-atalhos" class="sr">Escolha uma categoria</h2>
  <ul>${secoes.map((c) => `<li><a href="#${c.id}"><span class="bolha">${icone(c.icone)}</span><span class="nome">${c.nome}</span><b>${c.ofertas.length} ${c.ofertas.length > 1 ? 'achados' : 'achado'}</b></a></li>`).join('')}</ul>
</section>` : ''}
  ${destaques.length >= 3 ? `<section class="destaques" aria-labelledby="t-destaques">
  <div class="cabeca"><h2 id="t-destaques"><span class="bolha">${icone('flame')}</span>Maiores descontos de hoje</h2>
  <div class="setas"><button type="button" class="seta" data-rolar="-1" aria-label="Voltar">${icone('chevron-left')}</button><button type="button" class="seta" data-rolar="1" aria-label="Avançar">${icone('chevron-right')}</button></div></div>
  <ul class="grade">${destaques.map((o) => card(o, categorias.find((c) => c.id === o.categoria) ?? categorias.at(-1))).join('\n')}</ul>
</section>` : ''}
  ${n ? `<div class="controles"><p id="contagem" role="status"></p><label><span class="some-celular">Ordenar por</span><span class="sr">Ordenar por</span> <select id="ordem">
    <option value="categoria">Por categoria</option><option value="recentes">Mais recentes</option><option value="preco">Menor preço</option><option value="desconto">Maior desconto</option>
  </select></label></div>` : ''}
  <ul id="lista-unica" class="grade" hidden></ul>
  ${secoes.map((c) => `<section data-categoria="${c.id}" aria-labelledby="t-${c.id}">
  <div class="cabeca"><h2 id="t-${c.id}"><span class="bolha">${icone(c.icone)}</span>${c.nome}</h2>
  <div class="setas"><button type="button" class="seta" data-rolar="-1" aria-label="Voltar">${icone('chevron-left')}</button><button type="button" class="seta" data-rolar="1" aria-label="Avançar">${icone('chevron-right')}</button></div>
  <a class="ver-todas" href="#${c.id}" hidden>Ver todas<span class="sr"> as ofertas de ${c.nome}</span> <b>${c.ofertas.length}</b>${icone('chevron-right')}</a></div>
  <ul class="grade">${c.ofertas.map((o) => card(o, c)).join('\n')}</ul>
</section>`).join('\n')}
  <div id="vazio" class="vazio"${n ? ' hidden' : ''}><p><strong>${n ? 'Nenhum achado com essa busca.' : 'Os achados de hoje ainda não saíram.'}</strong></p><p>${n ? 'Tente outra palavra ou peça o produto no grupo.' : 'Entre no grupo para ver primeiro.'}</p><a class="botao-vip" href="${esc(config.linkGrupo)}" target="_blank" rel="noopener">${icone('message-circle')}<span>Entrar no grupo VIP</span></a></div>
</main>
<aside class="vip" aria-labelledby="t-vip">
  <div class="largura vip-linha">
    <div>
      <p class="selo">Grátis</p>
      <h2 id="t-vip">Ofertas relâmpago saem primeiro no <span>grupo VIP</span></h2>
      <p>Achados garimpados todo dia, cupons e preços baixos antes de acabar. Só eu posto, sem bagunça, e você sai quando quiser.</p>
      <a class="botao-ouro" href="${esc(config.linkGrupo)}" target="_blank" rel="noopener">${icone('message-circle')}<span>Entrar no grupo VIP</span></a>
    </div>
    <img src="avatar-joinha.png" alt="" width="380" height="500" loading="lazy">
  </div>
</aside>
<footer>
  <div class="largura rodape">
    <p class="marca"><img src="avatar-96.png" alt="" width="40" height="40" loading="lazy"><span>O Garimpeiro <em>de Ofertas</em></span></p>
    <p>Os links são de afiliado: posso ganhar comissão pela compra, sem custo a mais para você.</p>
    <p>Preços, cupons e estoque valem para o momento da postagem e podem mudar. Confira sempre na loja antes de pagar.</p>
    <p class="redes"><a href="${esc(config.linkGrupo)}" target="_blank" rel="noopener">Grupo no WhatsApp</a>${config.instagram ? `<a href="https://www.instagram.com/${esc(config.instagram)}/" target="_blank" rel="noopener">Instagram @${esc(config.instagram)}</a>` : ''}</p>
  </div>
</footer>
<a class="vip-flutuante" href="${esc(config.linkGrupo)}" target="_blank" rel="noopener" hidden>${icone('message-circle')}<span>Entrar no grupo VIP</span></a>
<div id="recado" role="status"></div>
</body>
</html>
`;
}
