// Página /top/ do site: os links dos carrosséis "Top custo-benefício" do Instagram.
// As listas chegam pelo ramo "top" deste repositório, enviado pelo computador do dono só depois que ele aprova o post.
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { icone } from './icones.mjs';

const ORIGEM = process.env.TOP_ORIGEM ?? 'https://raw.githubusercontent.com/jeanrodriguesnl26/garimpeiro-de-ofertas/top';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const versao = (f) => createHash('sha1').update(readFileSync(new URL(`../publico/${f}`, import.meta.url))).digest('hex').slice(0, 8);
const externo = 'target="_blank" rel="sponsored nofollow noopener"';
const diaMes = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
const LINK = /^https:\/\/(s\.shopee\.com\.br|shope\.ee)\/\w+$/;

/** Fica só com o que tem formato certo: a página nunca mostra link que não seja o de afiliado da Shopee. */
export function validas(dados) {
  return (Array.isArray(dados?.listas) ? dados.listas : [])
    .filter((l) => /^\d{4}-\d\d-\d\d$/.test(l.dia) && l.titulo && Array.isArray(l.produtos) && l.produtos.length && l.produtos.every((p) => LINK.test(p.link) && /^\d+\.jpg$/.test(p.foto) && p.nome && p.preco > 0))
    .sort((a, b) => b.dia.localeCompare(a.dia)).slice(0, 10);
}

async function pegar(caminho) {
  for (let t = 1; ; t++) {
    const r = await fetch(`${ORIGEM}/${caminho}`, { signal: AbortSignal.timeout(20_000) }).catch(() => null);
    if (r?.ok) return r;
    if (r?.status === 404) return null; // ainda não existe nenhuma lista
    if (t === 3) throw new Error(`${caminho} não baixou (${r?.status ?? 'sem resposta'})`);
    await new Promise((ok) => setTimeout(ok, t * 2000));
  }
}

function card(p, i, { nova }) {
  return `<li class="card">
  <div class="foto"><img src="${esc(p.foto)}" alt="" loading="lazy" decoding="async">${nova && p.desconto ? `<span class="desconto">-${Number(p.desconto)}%</span>` : ''}</div>
  <div class="corpo">
    <p class="meta"><span class="loja">${i + 1}º lugar</span></p>
    <h3><a class="link-oferta" href="${esc(p.link)}" ${externo}>${esc(p.nome)}</a></h3>
    <p class="nota"><span aria-hidden="true">★</span> ${esc(p.prova)}</p>
    <div class="valores">${nova ? `${p.aPartirDe ? '<p class="antigo">a partir de</p>' : ''}<p class="etiqueta">${reais(p.preco)}</p>` : ''}</div>
    <span class="pegar" aria-hidden="true">${nova ? 'Ver na Shopee' : 'Ver preço de hoje'}</span>
  </div>
</li>`;
}

/** `hoje`: AAAA-MM-DD. Listas de outros dias ficam sem preço, porque ele já pode ter mudado. */
export function paginaTop({ config, listas, hoje, url = '' }) {
  const base = url ? url.replace(/\/?$/, '/') : '';
  const descricao = 'Os produtos do Top custo-benefício do Instagram, com link direto para a Shopee.';
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>Top custo-benefício | ${esc(config.nome)}</title>
<meta name="description" content="${descricao}">
<meta name="theme-color" content="#1e1a16">
<meta property="og:type" content="website">
<meta property="og:title" content="Top custo-benefício">
<meta property="og:description" content="${descricao}">
${base ? `<meta property="og:url" content="${esc(base)}top/"><meta property="og:image" content="${esc(base)}avatar-perfil.png"><link rel="canonical" href="${esc(base)}top/">` : ''}
<link rel="icon" href="../simbolo-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700..800&family=Inter:wght@400..800&display=swap">
<link rel="stylesheet" href="../estilo.css?v=${versao('estilo.css')}">
</head>
<body>
<a class="pular" href="#listas">Ir para os produtos</a>
<header class="topo">
  <div class="largura topo-linha">
    <a class="marca" href="../"><img src="../avatar-96.png" alt="" width="44" height="44"><span>O Garimpeiro <em>de Ofertas</em></span></a>
    <a class="botao-vip" href="${esc(config.linkGrupo)}" target="_blank" rel="noopener">${icone('message-circle')}<span>Entrar no grupo <span class="some-celular">VIP</span></span></a>
  </div>
  <div class="largura abertura"><div>
    <p class="selo">Visto no Instagram</p>
    <h1>Top <span>custo-benefício</span></h1>
    <p id="resumo">Um tipo de produto por dia, 5 escolhidos. Comparo o preço, a nota de quem comprou e a quantidade vendida nos anúncios da Shopee. Não testei os produtos.</p>
  </div></div>
</header>
${listas.length > 1 ? `<nav class="categorias" aria-label="Listas"><div class="largura trilho">${listas.map((l) => `<a href="#d${l.dia}">${esc(l.titulo)} <b>${diaMes(l.dia)}</b></a>`).join('')}</div></nav>` : ''}
<main id="listas" class="largura" tabindex="-1">
${listas.length ? listas.map((l) => { const nova = l.dia >= hoje; return `<section id="d${l.dia}" aria-labelledby="t-${l.dia}">
  <div class="cabeca"><h2 id="t-${l.dia}">${esc(l.titulo)}</h2></div>
  <p class="antigo">${nova ? `Preços vistos em ${diaMes(l.consulta)} às ${esc(l.consulta.slice(11, 16))}. Podem mudar.` : `Lista de ${diaMes(l.dia)}. O preço pode ter mudado: confira na Shopee.`}</p>
  <ul class="grade">${l.produtos.map((p, i) => card(p, i, { nova })).join('\n')}</ul>
</section>`; }).join('\n') : `<div class="vazio"><p><strong>A próxima lista ainda não saiu.</strong></p><p>Enquanto isso, veja os achados de hoje.</p><a class="botao-ouro" href="../">Ver os achados de hoje</a></div>`}
</main>
<footer>
  <div class="largura rodape">
    <p class="marca"><img src="../avatar-96.png" alt="" width="40" height="40" loading="lazy"><span>O Garimpeiro <em>de Ofertas</em></span></p>
    <p>Publicidade: os links são de afiliado. Posso ganhar comissão pela compra, sem custo a mais para você. A comissão não conta na escolha.</p>
    <p>Preços e estoque valem para o momento da consulta e podem mudar. Confira sempre na loja antes de pagar.</p>
    <p class="redes"><a href="../">Achados de hoje</a><a href="${esc(config.linkGrupo)}" target="_blank" rel="noopener">Grupo no WhatsApp</a></p>
  </div>
</footer>
</body>
</html>
`;
}

/** Gera site/top/. Um problema aqui nunca derruba o resto do site. */
export async function gerarTop({ config, destino, url }) {
  let listas = [];
  const pasta = `${destino}/top`, hoje = new Date(Date.now() - 3 * 3600_000).toISOString().slice(0, 10);
  await mkdir(pasta, { recursive: true });
  try {
    listas = validas(await (await pegar('top.json'))?.json());
    for (const f of new Set(listas.flatMap((l) => l.produtos.map((p) => p.foto)))) {
      const r = await pegar(f); if (!r) throw new Error(`falta a foto ${f}`);
      await writeFile(`${pasta}/${f}`, Buffer.from(await r.arrayBuffer()));
    }
  } catch (erro) { console.warn(`Página Top sem listas agora: ${erro.message}.`); listas = []; }
  await writeFile(`${pasta}/index.html`, paginaTop({ config, listas, hoje, url }));
  // O publicador do Instagram lê este arquivo para ter certeza de que os links já estão no ar.
  await writeFile(`${pasta}/top.json`, JSON.stringify({ listas }));
  return listas.length;
}
