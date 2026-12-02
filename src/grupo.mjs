// Lê um GRUPO público. O Telegram não tem página com o histórico de grupos, mas cada
// mensagem abre sozinha em t.me/<grupo>/<número>. O que já foi lido fica em cache/mensagens.json.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { baixarPagina, lerBloco } from './telegram.mjs';

const REVISAR_POR_VEZ = 80; // mensagens antigas relidas a cada execução, para notar posts apagados ou editados
const faixa = (de, ate) => Array.from({ length: Math.max(0, ate - de + 1) }, (_, i) => de + i);
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** Mensagem lida, ou null se ela não existe (apagada ou ainda não postada). */
export async function lerMensagem(grupo, id, { autorConhecido = false, baixar = baixarPagina, pausa = 300 } = {}) {
  let msg;
  // O Telegram omite o autor em boa parte das leituras; insistir costuma resolver.
  for (let tentativa = 1; tentativa <= 4; tentativa++) {
    const html = await baixar(`https://t.me/${grupo}/${id}?embed=1&mode=tme`);
    if (/err_message[\s\S]*Post not found/i.test(html)) return null;
    const nova = lerBloco(html);
    if (!nova) throw new Error(`O Telegram não mostrou a mensagem ${id} de t.me/${grupo}. O grupo continua público?`);
    msg = { ...nova, foto: nova.foto ?? msg?.foto };
    if (msg.autor || autorConhecido) break;
    await esperar(pausa * Math.min(tentativa, 4));
  }
  return msg;
}

export async function atualizarEstado(estado, { limite, maximo, ler, agora = Date.now() }) {
  const { mensagens } = estado;
  const lidas = new Set();

  const lerVarias = async (ids) => {
    const fila = [...ids];
    const achadas = [];
    await Promise.all(Array.from({ length: 6 }, async () => {
      while (fila.length) {
        const id = fila.shift();
        const antiga = mensagens[id];
        const nova = await ler(id, !!antiga?.autor);
        lidas.add(id);
        if (!nova) { delete mensagens[id]; continue; }
        // Quem postou não muda: uma leitura sem autor não apaga o que já foi confirmado.
        mensagens[id] = { ...nova, autor: nova.autor || antiga?.autor || '', foto: nova.foto ?? antiga?.foto, lidoEm: agora };
        achadas.push(id);
      }
    }));
    return achadas.sort((a, b) => a - b);
  };

  if (!estado.ultimo) {
    // Primeira vez: acha a mensagem mais nova por aproximação e lê dali para trás.
    const existePerto = async (id) => (await lerVarias(faixa(id, id + 9))).length > 0;
    let baixo = 0;
    let alto = 1;
    while (alto <= Math.max(256, baixo * 4)) {
      if (await existePerto(alto)) baixo = alto;
      alto *= 2;
    }
    if (!baixo) throw new Error('Nenhuma mensagem encontrada no grupo.');
    alto = baixo * 2;
    while (alto - baixo > 10) {
      const meio = Math.floor((baixo + alto) / 2);
      if (await existePerto(meio)) baixo = meio; else alto = meio;
    }
    estado.ultimo = Math.max(...Object.keys(mensagens).map(Number));
    let vazios = 0;
    for (let fim = estado.ultimo; fim > 0 && vazios < 5 && Object.keys(mensagens).length < maximo; fim -= 40) {
      const ids = faixa(Math.max(1, fim - 39), fim);
      await lerVarias(ids.filter((id) => !lidas.has(id)));
      const doLote = ids.filter((id) => mensagens[id]);
      vazios = doLote.length ? 0 : vazios + 1;
      if (doLote.length && doLote.every((id) => Date.parse(mensagens[id].data) < limite)) break;
    }
  }

  // Mensagens novas. As sondas mais à frente evitam travar quando muitas seguidas foram apagadas.
  for (;;) {
    const novas = await lerVarias(faixa(estado.ultimo + 1, estado.ultimo + 20));
    if (novas.length) { estado.ultimo = novas.at(-1); continue; }
    const [adiante] = await lerVarias(faixa(1, 16).map((n) => estado.ultimo + 20 + n * 25));
    if (!adiante) break;
    await lerVarias(faixa(estado.ultimo + 21, adiante - 1).filter((id) => !lidas.has(id)));
    estado.ultimo = adiante;
  }

  for (const [id, m] of Object.entries(mensagens)) if (Date.parse(m.data) < limite) delete mensagens[id];

  // Sem autor confirmado primeiro; depois, as que estão há mais tempo sem conferir.
  const revisar = Object.values(mensagens).filter((m) => !lidas.has(m.id))
    .sort((a, b) => !!a.autor - !!b.autor || a.lidoEm - b.lidoEm).slice(0, REVISAR_POR_VEZ);
  await lerVarias(revisar.map((m) => m.id));
  return estado;
}

/**
 * Em grupo público qualquer membro pode escrever: só entra no site o que o bot (ou o próprio grupo) postou.
 * Enquanto o Telegram não informa o autor, vale o modelo do bot: a mensagem precisa ter todos os `textos`.
 */
export function doBot(msg, permitidos, textos = []) {
  if (msg.autor) return permitidos.has(msg.autor.toLowerCase());
  return textos.length > 0 && textos.every((t) => msg.texto.includes(t));
}

export async function lerGrupo(grupo, { limite, maximo, autores, textos, arquivo }) {
  let estado = { grupo, ultimo: 0, mensagens: {} };
  try {
    const salvo = JSON.parse(await readFile(arquivo, 'utf8'));
    if (salvo.grupo === grupo) estado = salvo;
  } catch { /* primeira execução */ }

  await atualizarEstado(estado, { limite, maximo, ler: (id, autorConhecido) => lerMensagem(grupo, id, { autorConhecido }) });
  await mkdir(dirname(arquivo), { recursive: true });
  await writeFile(arquivo, JSON.stringify(estado));

  const permitidos = new Set([...autores, grupo].map((a) => a.replace(/^@/, '').toLowerCase()));
  const todas = Object.values(estado.mensagens);
  const aceitas = todas.filter((m) => doBot(m, permitidos, textos));
  const semAutor = todas.filter((m) => !m.autor).length;
  console.log(`${process.env.GITHUB_ACTIONS ? '::notice::' : ''}Grupo: última mensagem ${estado.ultimo}, ${todas.length} de hoje, ${aceitas.length} do bot, ${semAutor} sem autor informado pelo Telegram.`);
  // De madrugada é normal não haver nada: publica a página vazia em vez de manter os preços de ontem.
  if (!aceitas.length) console.warn(`Nenhuma oferta de ${[...permitidos].join(', ')} hoje. Se o bot já postou, confira "postadoPor" no config.json.`);
  return aceitas.sort((a, b) => b.id - a.id).slice(0, maximo);
}
