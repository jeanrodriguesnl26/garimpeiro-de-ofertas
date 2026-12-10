// npm run artes -> lê as ofertas novas do site e, a cada 3, monta uma arte 1080x1350 para o Instagram.
// As artes e as legendas ficam em artes/AAAA-MM-DD/. O que já virou arte fica anotado em artes/.estado.json.
// Use --site=http://localhost:4173 para testar com o site local.
import { execFile } from 'node:child_process';
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { categorias } from './categorias.mjs';

const pasta = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const arg = (nome) => process.argv.find((a) => a.startsWith(`--${nome}=`))?.split('=').slice(1).join('=');
const SITE = (arg('site') ?? 'http://www.ogarimpeirodeofertas.com.br').replace(/\/$/, '');
const POR_ARTE = 3;
const config = JSON.parse(await readFile(pasta('config.json'), 'utf8'));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const agoraSP = () => new Date(Date.now() - 3 * 3600_000).toISOString(); // horário de Brasília (UTC-3)
const nomeCategoria = (id) => categorias.find((c) => c.id === id)?.nome ?? '';

async function acharChrome() {
  const caminhos = [
    process.env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    `${process.env.LOCALAPPDATA}/Google/Chrome/Application/chrome.exe`,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  ].filter(Boolean);
  for (const c of caminhos) if (await access(c).then(() => true, () => false)) return c;
  throw new Error('Não achei o Chrome nem o Edge. Informe o caminho na variável CHROME.');
}

function cartao(o) {
  const preco = o.preco !== null
    ? `${o.precoAntigo ? `<s>${reais(o.precoAntigo)}</s>` : ''}<span class="preco">${o.aPartirDe ? '<small>a partir de</small>' : ''}${reais(o.preco)}*</span>`
    : '<span class="preco">Ver preço no link</span>';
  return `<article>
    <div class="foto"><img src="${esc(new URL(o.foto, SITE + '/').href)}" alt=""></div>
    <div class="info">
      <p class="cat">${esc(nomeCategoria(o.categoria))}${o.loja && o.loja !== 'Loja' ? ` · ${esc(o.loja)}` : ''}</p>
      <h2>${esc(o.titulo)}</h2>
      <div class="valores">${preco}${o.desconto ? `<span class="off">-${o.desconto}%</span>` : ''}</div>
      ${o.cupons?.length ? `<p class="cupom">Cupom: <b>${esc(o.cupons[0])}</b></p>` : o.freteGratis ? '<p class="frete">Frete grátis</p>' : ''}
    </div>
  </article>`;
}

function html(ofertas, numero) {
  const arquivo = (f) => pathToFileURL(pasta(`publico/${f}`)).href;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700..800&family=Inter:wght@400..800&display=block">
<style>
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1350px;overflow:hidden;background:#fff8ec;color:#1e1a16;font-family:Inter,sans-serif;display:flex;flex-direction:column}
header{padding:64px 72px 34px;position:relative}
.selo{display:inline-block;background:#f4b800;padding:10px 20px;border-radius:12px;font:800 24px/1 'Bricolage Grotesque';letter-spacing:.14em}
h1{margin-top:22px;font:800 84px/.95 'Bricolage Grotesque';letter-spacing:-.03em}
h1 span{color:#c99400}
.brilho{position:absolute;right:86px;top:70px;width:46px;height:46px;background:#ff7a3d;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)}
main{flex:1;display:flex;flex-direction:column;gap:22px;padding:0 56px}
article{flex:1;display:flex;gap:30px;align-items:center;background:#fff;border:2px solid #eadfcc;border-radius:32px;padding:22px 30px 22px 22px;min-height:0}
.foto{width:250px;height:250px;flex:none;border-radius:22px;overflow:hidden;background:#fff;display:grid;place-items:center}
.foto img{width:100%;height:100%;object-fit:contain}
.info{flex:1;min-width:0;display:flex;flex-direction:column;gap:12px}
.cat{font-size:22px;font-weight:700;color:#6b6157;text-transform:uppercase;letter-spacing:.06em}
h2{font:700 33px/1.2 Inter;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.valores{display:flex;align-items:center;flex-wrap:wrap;gap:12px 16px;margin-top:4px}
s{font-size:26px;color:#6b6157}
.preco{background:#f4b800;border-radius:14px;padding:6px 18px;font:800 46px/1.15 'Bricolage Grotesque';letter-spacing:-.01em;display:inline-flex;align-items:baseline;gap:10px}
.preco small{font:700 20px Inter}
.off{background:#17784a;color:#fff;border-radius:12px;padding:6px 14px;font:800 28px/1.2 Inter}
.cupom,.frete{font-size:24px;font-weight:700;color:#17784a}
.cupom b{border:2px dashed #c99400;border-radius:10px;padding:2px 10px;color:#1e1a16;background:#fff8e0}
footer{margin-top:28px;background:#1e1a16;color:#fff;display:flex;align-items:center;gap:24px;padding:26px 56px 30px}
footer img{width:92px;height:92px;border-radius:50%}
footer .txt{flex:1}
footer .vip{display:inline-block;background:#c23400;border-radius:14px;padding:12px 22px;font:800 30px/1.1 'Bricolage Grotesque'}
footer p{margin-top:10px;font-size:20px;color:#c9bfb2}
footer .ig{font:700 26px Inter;color:#f4b800;text-align:right}
</style></head><body>
<header><p class="selo">Achados do Garimpeiro</p><h1>Garimpei <span>pra você</span></h1><i class="brilho"></i></header>
<main>${ofertas.map(cartao).join('')}</main>
<footer><img src="${arquivo('avatar-96.png')}" alt="">
  <div class="txt"><span class="vip">Link do grupo VIP na bio</span><p>*Preço no momento da postagem. #publi link de afiliado</p></div>
  <div class="ig">@${esc(config.instagram)}<br><span style="color:#c9bfb2;font-size:20px">arte ${numero}</span></div>
</footer></body></html>`;
}

function legenda(ofertas) {
  const linhas = ofertas.map((o, i) => {
    const preco = o.preco !== null ? ` — ${o.aPartirDe ? 'a partir de ' : ''}${reais(o.preco)}${o.desconto ? ` (-${o.desconto}%)` : ''}` : '';
    const cupom = o.cupons?.length ? ` · cupom ${o.cupons[0]}` : '';
    return `${['1️⃣', '2️⃣', '3️⃣'][i] ?? '•'} ${o.titulo}${preco}${cupom}`;
  });
  const tags = [...new Set(ofertas.map((o) => `#${nomeCategoria(o.categoria).split(' ')[0].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()}`))];
  return `⛏️ Garimpei pra você: ${ofertas.length} achados de hoje

${linhas.join('\n')}

💰 Preços no momento da postagem, podem mudar.
👉 Os links estão no grupo VIP e no site: link na bio!

#publi link de afiliado
#achadinhos #achadosshopee #promocao #ofertas ${tags.join(' ')}
`;
}

async function fotografar(chrome, conteudo, saida) {
  const tmp = join(tmpdir(), `garimpeiro-arte-${process.pid}.html`);
  await writeFile(tmp, conteudo);
  try {
    await promisify(execFile)(chrome, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
      '--window-size=1080,1350', '--virtual-time-budget=15000', `--screenshot=${saida}`, pathToFileURL(tmp).href,
    ], { timeout: 90_000 });
  } finally {
    await rm(tmp, { force: true });
  }
}

const arquivoEstado = pasta('artes/.estado.json');
const estado = JSON.parse(await readFile(arquivoEstado, 'utf8').catch(() => '{"usados":[]}'));
const usados = new Set(estado.usados);

const resposta = await fetch(`${SITE}/ofertas.json`, { signal: AbortSignal.timeout(30_000), headers: { 'cache-control': 'no-cache' } });
if (!resposta.ok) throw new Error(`O site respondeu ${resposta.status} em ${SITE}/ofertas.json`);
const ofertas = await resposta.json();

// Só entram produtos com foto e preço; cupons soltos não viram arte. Os mais antigos saem primeiro.
const novas = ofertas.filter((o) => !usados.has(o.id) && o.foto && o.preco !== null && o.categoria !== 'cupons').sort((a, b) => a.id - b.id);
const grupos = [];
while (novas.length >= POR_ARTE) grupos.push(novas.splice(0, POR_ARTE));

if (!grupos.length) {
  console.log(`${agoraSP().slice(0, 16)} Nenhuma arte nova: ${novas.length} produto(s) novo(s) esperando completar ${POR_ARTE}.`);
} else {
  const chrome = await acharChrome();
  const dia = agoraSP().slice(0, 10);
  await mkdir(pasta(`artes/${dia}`), { recursive: true });
  for (const grupo of grupos) {
    estado.contador = (estado.contador ?? 0) + 1;
    const nome = `${agoraSP().slice(11, 16).replace(':', 'h')}-arte-${String(estado.contador).padStart(3, '0')}`;
    await fotografar(chrome, html(grupo, estado.contador), pasta(`artes/${dia}/${nome}.png`));
    await writeFile(pasta(`artes/${dia}/${nome}-legenda.txt`), legenda(grupo));
    for (const o of grupo) usados.add(o.id);
    estado.usados = [...usados].slice(-2000);
    await writeFile(arquivoEstado, JSON.stringify(estado));
    console.log(`Arte pronta: artes/${dia}/${nome}.png (${grupo.map((o) => o.titulo.slice(0, 30)).join(' | ')})`);
  }
  if (novas.length) console.log(`${novas.length} produto(s) esperando completar ${POR_ARTE} para a próxima arte.`);
}
