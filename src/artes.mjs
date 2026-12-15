// npm run artes -> lê as ofertas novas do site e monta uma arte de stories 1080x1920 para cada uma (artes/AAAA-MM-DD/).
// npm run artes -- --top5 -> monta a arte de feed 1080x1350 com as 5 ofertas de maior desconto do dia (artes/AAAA-MM-DD/top5-do-dia.png).
// Cada oferta tem um espaço livre para colar o adesivo de link do Instagram.
// O que já virou arte fica anotado em artes/.estado.json. Use --site=http://localhost:4173 para testar com o site local.
import { execFile } from 'node:child_process';
import { access, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { categorias } from './categorias.mjs';

const pasta = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const arg = (nome) => process.argv.find((a) => a.startsWith(`--${nome}=`))?.split('=').slice(1).join('=');
const SITE = (arg('site') ?? 'http://www.ogarimpeirodeofertas.com.br').replace(/\/$/, '');
const config = JSON.parse(await readFile(pasta('config.json'), 'utf8'));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const agoraSP = () => new Date(Date.now() - 3 * 3600_000).toISOString(); // horário de Brasília (UTC-3)
const nomeCategoria = (id) => categorias.find((c) => c.id === id)?.nome ?? '';
const arquivo = (f) => pathToFileURL(pasta(f)).href;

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

// Partes iguais nos dois modelos
const BASE = `
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1350px;overflow:hidden;background:#fff8ec;color:#1e1a16;font-family:Inter,sans-serif;display:flex;flex-direction:column}
header{padding:52px 64px 26px;position:relative}
.selo{display:inline-block;background:#f4b800;padding:10px 20px;border-radius:12px;font:800 24px/1 'Bricolage Grotesque';letter-spacing:.14em}
h1{margin-top:18px;font:800 76px/.95 'Bricolage Grotesque';letter-spacing:-.03em}
h1 span{color:#c99400}
.brilho{position:absolute;right:80px;top:58px;width:46px;height:46px;background:#ff7a3d;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)}
main{flex:1;display:flex;flex-direction:column;gap:20px;padding:0 48px;min-height:0}
article{background:#fff;border:2px solid #eadfcc;border-radius:32px;min-height:0}
.foto{flex:none;border-radius:22px;overflow:hidden;background:#fff;display:grid;place-items:center}
.foto img{width:100%;height:100%;object-fit:contain}
.cat{font-size:21px;font-weight:700;color:#6b6157;text-transform:uppercase;letter-spacing:.06em}
h2{font-family:Inter;font-weight:700;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden}
.valores{display:flex;align-items:center;flex-wrap:wrap;gap:10px 14px}
s{color:#6b6157}
.preco{background:#f4b800;border-radius:14px;font-family:'Bricolage Grotesque';font-weight:800;letter-spacing:-.01em;display:inline-flex;align-items:baseline;gap:10px}
.preco small{font:700 20px Inter}
.off{background:#17784a;color:#fff;border-radius:12px;font-weight:800}
.extra{font-size:22px;font-weight:700;color:#17784a}
.extra b{border:2px dashed #c99400;border-radius:10px;padding:1px 10px;color:#1e1a16;background:#fff8e0}
/* Espaço livre para colar o adesivo de link do Instagram */
.link{border:2.5px dashed #e3d6bf;border-radius:18px;background:#fffdf8}
footer{margin-top:24px;background:#1e1a16;color:#fff;display:flex;align-items:center;gap:24px;padding:24px 52px 28px}
footer img{width:88px;height:88px;border-radius:50%}
footer .txt{flex:1}
footer .vip{display:inline-block;background:#c23400;border-radius:14px;padding:12px 22px;font:800 30px/1.1 'Bricolage Grotesque'}
footer p{margin-top:10px;font-size:20px;color:#c9bfb2}
footer .ig{font:700 26px Inter;color:#f4b800}`;

// Nada na página vem da internet: um pedido sem resposta deixa o Chrome esperando para sempre.
const fontes = `<style>
@font-face{font-family:'Bricolage Grotesque';font-weight:700 800;font-display:block;src:url('${arquivo('src/fontes/bricolage-grotesque.woff2')}') format('woff2')}
@font-face{font-family:Inter;font-weight:400 800;font-display:block;src:url('${arquivo('src/fontes/inter.woff2')}') format('woff2')}
</style>`;
const topo = '<header><p class="selo">Achados do Garimpeiro</p><h1>Garimpei <span>pra você</span></h1><i class="brilho"></i></header>';
const rodape = () => `<footer><img src="${arquivo('publico/avatar-96.png')}" alt="">
  <div class="txt"><span class="vip">Link do grupo VIP na bio</span><p>*Preço no momento da postagem. #publi link de afiliado</p></div>
  <div class="ig">@${esc(config.instagram)}</div></footer>`;

/** Baixa a foto da oferta antes de abrir o Chrome, com limite de tempo e novas tentativas. */
async function comImagem(o) {
  for (let tentativa = 1; ; tentativa++) {
    try {
      const r = await fetch(new URL(o.foto, SITE + '/'), { signal: AbortSignal.timeout(15_000) });
      const tipo = r.headers.get('content-type') ?? '';
      if (!r.ok || !tipo.startsWith('image/')) throw new Error(`resposta ${r.status}`);
      return { ...o, imagem: `data:${tipo};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}` };
    } catch (erro) {
      if (tentativa === 3) throw new Error(`a foto não baixou: ${erro.message}`);
      await new Promise((ok) => setTimeout(ok, tentativa * 2000));
    }
  }
}

function partes(o) {
  return {
    foto: `<div class="foto"><img src="${o.imagem}" alt=""></div>`,
    cat: `<p class="cat">${esc(nomeCategoria(o.categoria))}${o.loja && o.loja !== 'Loja' ? ` · ${esc(o.loja)}` : ''}</p>`,
    titulo: `<h2>${esc(o.titulo)}</h2>`,
    valores: `<div class="valores">${o.precoAntigo ? `<s>${reais(o.precoAntigo)}</s>` : ''}<span class="preco">${o.aPartirDe ? '<small>a partir de</small>' : ''}${reais(o.preco)}*</span>${o.desconto ? `<span class="off">-${o.desconto}%</span>` : ''}</div>`,
    extra: o.cupons?.length ? `<p class="extra">Cupom: <b>${esc(o.cupons[0])}</b></p>` : o.freteGratis ? '<p class="extra">Frete grátis</p>' : '',
  };
}

function htmlTop5(ofertas) {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">${fontes}<style>${BASE}
header{padding-bottom:22px}
main{gap:14px}
article{flex:1;display:flex;gap:20px;align-items:center;padding:12px 18px 12px 12px;position:relative}
.pos{position:absolute;left:-14px;top:-12px;width:50px;height:50px;border-radius:50%;background:#1e1a16;color:#f4b800;display:grid;place-items:center;font:800 28px 'Bricolage Grotesque';border:3px solid #fff8ec}
.foto{width:156px;height:156px;border-radius:18px}
.info{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.cat{font-size:17px}
h2{font-size:25px;line-height:1.2;-webkit-line-clamp:2}
s{font-size:20px}
.preco{padding:2px 12px;font-size:34px;line-height:1.15}
.preco small{font-size:16px}
.off{padding:4px 10px;font-size:24px}
.extra{display:none}
.link{width:170px;align-self:stretch;flex:none}
</style></head><body>
<header><p class="selo">Top 5 do dia</p><h1>Maiores descontos <span>de hoje</span></h1><i class="brilho"></i></header>
<main>${ofertas.map((o, i) => { const p = partes(o); return `<article><b class="pos">${i + 1}</b>${p.foto}<div class="info">${p.cat}${p.titulo}${p.valores}</div><div class="link"></div></article>`; }).join('')}</main>
${rodape()}</body></html>`;
}

// Stories (1080x1920): o topo (~200px) e a base (~230px) ficam sob a barra do Instagram, então ali não vai nada importante.
function htmlUnica(o) {
  const p = partes(o);
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">${fontes}<style>${BASE}
body{height:1920px}
header{padding:190px 64px 34px}
.brilho{top:196px}
h1{font-size:88px}
main{padding:0 44px}
article{flex:1;display:flex;flex-direction:column;gap:18px;padding:30px 38px 36px}
.foto{width:100%;flex:1;min-height:0;position:relative}
.foto img{position:absolute;inset:0}
.cat{font-size:24px}
h2{font-size:46px;line-height:1.18;-webkit-line-clamp:3}
s{font-size:34px}
.preco{padding:8px 26px;font-size:78px;line-height:1.1}
.preco small{font-size:26px}
.off{padding:10px 18px;font-size:40px}
.extra{font-size:30px}
.link{height:170px;flex:none;margin-top:6px}
footer{margin-top:34px;padding:30px 56px 230px}
footer .vip{font-size:34px}
footer p{font-size:22px}
</style></head><body>${topo}
<main><article>${p.foto}${p.cat}${p.titulo}${p.valores}${p.extra}<div class="link"></div></article></main>
${rodape()}</body></html>`;
}

// O Chrome roda com um perfil próprio e vazio: com o perfil do usuário (extensões, apps do Google) ele às vezes não fecha.
async function fotografar(chrome, conteudo, saida, altura = 1350) {
  const tmp = join(tmpdir(), `garimpeiro-arte-${process.pid}.html`);
  const perfil = join(tmpdir(), 'garimpeiro-chrome');
  await writeFile(tmp, conteudo);
  await rm(saida, { force: true });
  try {
    await promisify(execFile)(chrome, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
      `--user-data-dir=${perfil}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions',
      `--window-size=1080,${altura}`, '--virtual-time-budget=15000', '--timeout=30000', `--screenshot=${saida}`, pathToFileURL(tmp).href,
    ], { timeout: 90_000 });
  } catch (erro) {
    // Travou depois de salvar a imagem: a arte está pronta, segue.
    if (!(await access(saida).then(() => true, () => false))) throw erro;
  } finally {
    await rm(tmp, { force: true });
  }
  // Com o computador muito ocupado (render de vídeo), o --timeout vence antes de a página aparecer e a imagem sai em branco.
  if ((await stat(saida)).size < 40_000) {
    await rm(saida, { force: true });
    throw new Error('a imagem saiu em branco; computador ocupado?');
  }
}

const resposta = await fetch(`${SITE}/ofertas.json`, { signal: AbortSignal.timeout(30_000), headers: { 'cache-control': 'no-cache' } });
if (!resposta.ok) throw new Error(`O site respondeu ${resposta.status} em ${SITE}/ofertas.json`);
// Só entram produtos com foto e preço; cupons soltos não viram arte. Os mais antigos saem primeiro.
const validas = (await resposta.json()).filter((o) => o.foto && o.preco !== null && o.categoria !== 'cupons').sort((a, b) => a.id - b.id);

const diaSP = (iso) => new Date(new Date(iso).getTime() - 3 * 3600_000).toISOString().slice(0, 10);
const dia = agoraSP().slice(0, 10);
const hora = agoraSP().slice(11, 16).replace(':', 'h');
await mkdir(pasta(`artes/${dia}`), { recursive: true });

if (process.argv.includes('--top5')) {
  // As 5 ofertas de hoje com maior desconto (empate: a mais recente primeiro).
  const candidatas = validas.filter((o) => o.desconto && diaSP(o.data) === dia).sort((a, b) => b.desconto - a.desconto || b.id - a.id);
  const melhores = [];
  for (const o of candidatas) {
    if (melhores.length === 5) break;
    await comImagem(o).then((c) => melhores.push(c), (erro) => console.log(`Top 5: oferta ${o.id} ficou de fora (${erro.message}).`));
  }
  if (!melhores.length) {
    console.log(`${agoraSP().slice(0, 16)} Top 5: nenhuma oferta com desconto hoje.`);
  } else {
    const nome = `artes/${dia}/top5-do-dia.png`;
    await fotografar(await acharChrome(), htmlTop5(melhores), pasta(nome));
    console.log(`${agoraSP().slice(0, 16)} Top 5 pronto: ${nome} (${melhores.map((o) => `-${o.desconto}%`).join(' ')})`);
  }
} else {
  const arquivoEstado = pasta('artes/.estado.json');
  const estado = JSON.parse(await readFile(arquivoEstado, 'utf8').catch(() => '{}'));
  const feitas = new Set(estado.unicas ?? []);
  let chrome;
  let total = 0;
  for (const o of validas.filter((x) => !feitas.has(x.id))) {
    chrome ??= await acharChrome();
    const nome = `artes/${dia}/${hora}-oferta-${o.id}.png`;
    try {
      await fotografar(chrome, htmlUnica(await comImagem(o)), pasta(nome), 1920);
    } catch (erro) {
      // Uma arte que falhou não segura as outras; ela é tentada de novo na próxima hora.
      console.log(`Arte da oferta ${o.id} falhou (${erro.killed ? 'o Chrome travou' : erro.message.split('\n')[0]}); tento de novo na próxima hora.`);
      continue;
    }
    feitas.add(o.id);
    await writeFile(arquivoEstado, JSON.stringify({ unicas: [...feitas].slice(-2000) }));
    total++;
    console.log(`Arte pronta: ${nome} (${o.titulo.slice(0, 40)})`);
  }
  console.log(`${agoraSP().slice(0, 16)} ${total ? `${total} arte(s) nova(s).` : 'Nenhuma arte nova.'}`);
}
