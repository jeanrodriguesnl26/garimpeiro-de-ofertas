// npm run build -> lê o grupo ou canal do config.json e gera a pasta site/
// npm run demo  -> gera a mesma página com ofertas de exemplo
import { access, cp, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { categorias } from './categorias.mjs';
import { montarOfertas } from './ofertas.mjs';
import { pagina } from './pagina.mjs';
import { lerGrupo } from './grupo.mjs';
import { gerarTop } from './top.mjs';
import { ehCanal, inicioDoDia, lerCanal } from './telegram.mjs';

const pasta = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const demo = process.argv.includes('--demo');
const config = JSON.parse(await readFile(pasta('config.json'), 'utf8'));

async function mensagensDeExemplo() {
  const lista = JSON.parse(await readFile(pasta('dados/exemplo.json'), 'utf8'));
  return lista.map(([minutos, texto], i) => ({
    id: lista.length - i, texto, links: ['https://shopee.com.br/'],
    data: new Date(Math.max(inicioDoDia(), Date.now() - minutos * 60_000)).toISOString(),
  }));
}

async function mensagensDoTelegram() {
  const nome = config.telegram.trim().replace(/^(https?:\/\/)?(t\.me\/)?(s\/)?@?/, '').replace(/\/$/, '');
  if (!/^[a-z]\w{3,31}$/i.test(nome)) {
    throw new Error('Preencha "telegram" no config.json com o endereço PÚBLICO do grupo ou canal (ex.: "meugrupo"). Links de convite com "+" não funcionam.');
  }
  const opcoes = { limite: inicioDoDia(), maximo: config.maximoDeOfertas };
  return (await ehCanal(nome))
    ? lerCanal(nome, opcoes)
    : lerGrupo(nome, { ...opcoes, autores: config.postadoPor, textos: config.textosDoBot, arquivo: pasta('cache/mensagens.json') });
}

/** Guarda as fotos em cache/ para não baixar tudo de novo a cada atualização. */
async function baixarFotos(ofertas) {
  await mkdir(pasta('cache'), { recursive: true });
  const fila = ofertas.filter((o) => o.foto);
  const baixar = async (o) => {
    const nome = `${o.id}.jpg`;
    const url = o.foto;
    o.foto = null;
    try {
      await access(pasta(`cache/${nome}`)).catch(async () => {
        const r = await fetch(url, { signal: AbortSignal.timeout(20_000) });
        if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) throw new Error(`resposta ${r.status}`);
        await writeFile(pasta(`cache/${nome}.tmp`), Buffer.from(await r.arrayBuffer()));
        await rename(pasta(`cache/${nome}.tmp`), pasta(`cache/${nome}`));
      });
      await cp(pasta(`cache/${nome}`), pasta(`site/fotos/${nome}`));
      o.foto = `fotos/${nome}`;
    } catch (erro) {
      console.warn(`Foto do post ${o.id} não baixou (${erro.message}); o card usa o ícone da categoria.`);
    }
  };
  await Promise.all(Array.from({ length: 8 }, async () => { while (fila.length) await baixar(fila.shift()); }));
  const emUso = new Set(ofertas.map((o) => `${o.id}.jpg`));
  for (const f of await readdir(pasta('cache'))) if (!emUso.has(f) && f !== 'mensagens.json') await rm(pasta(`cache/${f}`));
}

const mensagens = demo ? await mensagensDeExemplo() : await mensagensDoTelegram();
const ofertas = montarOfertas(mensagens);

await rm(pasta('site'), { recursive: true, force: true });
await mkdir(pasta('site/fotos'), { recursive: true });
await cp(pasta('publico'), pasta('site'), { recursive: true });
if (!demo) await baixarFotos(ofertas);
await writeFile(pasta('site/index.html'), pagina({ config, ofertas, categorias, demo, url: process.env.URL_DO_SITE ?? '' }));
// Lista simples das ofertas, usada pela rotina que monta as artes do Instagram (npm run artes).
await writeFile(pasta('site/ofertas.json'), JSON.stringify(ofertas.map((o) => ({
  id: o.id, data: o.data, titulo: o.titulo, categoria: o.categoria, loja: o.loja, foto: o.foto,
  preco: o.preco, precoAntigo: o.precoAntigo, aPartirDe: o.aPartirDe ?? false, desconto: o.desconto, cupons: o.cupons, freteGratis: o.freteGratis,
}))));
// Links do "Top custo-benefício" do Instagram, em /top/.
if (!demo) await gerarTop({ config, destino: pasta('site'), url: process.env.URL_DO_SITE ?? '' });

console.log(`${mensagens.length} mensagens lidas, ${ofertas.length} ofertas no site${demo ? ' (exemplo)' : ''}.`);
