// Lê as páginas públicas do Telegram (sem login e sem token). Canais têm histórico em t.me/s/<canal>;
// para grupos, veja grupo.mjs.

/** Meia-noite de hoje em Brasília (UTC-3). O site só mostra ofertas postadas a partir daí. */
export const inicioDoDia = (agora = Date.now()) => Math.floor((agora - 10_800_000) / 86_400_000) * 86_400_000 + 10_800_000;

const entidades = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export const decodificar = (s) =>
  s.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (tudo, hex, dec, nome) =>
    hex ? String.fromCodePoint(parseInt(hex, 16)) : dec ? String.fromCodePoint(+dec) : entidades[nome] ?? tudo);

/** HTML da mensagem -> texto. `código` fica entre crases e preço riscado ganha "de" na frente. */
export function paraTexto(html) {
  return decodificar(
    html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<(?:s|del|strike)>(?=[^<]*R(?:\$|&#0?36;))/gi, ' de ')
      .replace(/<\/?(?:code|pre)\b[^>]*>/gi, '`')
      .replace(/<[^>]+>/g, '')
  ).replace(/ /g, ' ');
}

/** Lê uma mensagem do HTML do Telegram (o mesmo em canais e em grupos). */
export function lerBloco(bloco) {
  const id = +(bloco.match(/data-post="[^"]*\/(\d+)"/)?.[1] ?? 0);
  const data = bloco.match(/<a class="tgme_widget_message_date"[\s\S]*?datetime="([^"]+)"/)?.[1];
  if (!id || !data) return null;
  // Autor: usuário do Telegram; "?" se é alguém sem usuário; vazio se o Telegram não informou.
  const nomeAutor = bloco.match(/class="tgme_widget_message_author_name"([^>]*)>([\s\S]*?)<\/(?:a|span)>/);
  const autor = nomeAutor?.[1].match(/href="https:\/\/t\.me\/(\w+)"/)?.[1] ?? (nomeAutor?.[2].replace(/<[^>]+>/g, '').trim() ? '?' : '');
  const html = bloco.match(/<div class="tgme_widget_message_text js-message_text"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? '';
  const botoes = [...bloco.matchAll(/<a class="[^"]*inline_button[^"]*"[^>]*href="([^"]+)"/g)].map((m) => decodificar(m[1]));
  const links = [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => decodificar(m[1]));
  const foto = bloco.match(
    /(?:message_photo_wrap|message_video_thumb|link_preview_image|link_preview_right_image)[^>]*background-image:url\('([^']+)'\)/
  )?.[1];
  return { id, data, autor, texto: paraTexto(html), links: [...new Set([...links, ...botoes])], foto: foto && decodificar(foto) };
}

export const extrairMensagens = (pagina) =>
  pagina.split('tgme_widget_message_wrap').slice(1).map(lerBloco).filter(Boolean);

export async function baixarPagina(url) {
  for (let tentativa = 1; ; tentativa++) {
    try {
      const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20_000) });
      if (r.status >= 300 && r.status < 400) return '';
      if (!r.ok) throw new Error(`Telegram respondeu ${r.status}`);
      return await r.text();
    } catch (erro) {
      if (tentativa === 3) throw erro;
      await new Promise((ok) => setTimeout(ok, tentativa * 2000));
    }
  }
}

export const ehCanal = async (nome) => (await baixarPagina(`https://t.me/s/${nome}`)).includes('tgme_widget_message_wrap');

/** Volta no histórico do canal até a data `limite` ou juntar `maximo` mensagens. */
export async function lerCanal(canal, { limite, maximo }) {
  const mensagens = new Map();
  let antes = Infinity;
  while (mensagens.size < maximo) {
    const pagina = await baixarPagina(`https://t.me/s/${canal}${antes === Infinity ? '' : `?before=${antes}`}`);
    const lote = extrairMensagens(pagina);
    if (!lote.length) {
      // Melhor falhar do que trocar o site no ar por uma página vazia.
      if (antes === Infinity) throw new Error(`Nenhuma mensagem em t.me/s/${canal}. O canal existe, é público e já tem posts?`);
      break;
    }
    for (const m of lote) if (Date.parse(m.data) >= limite) mensagens.set(m.id, m);
    const menor = Math.min(...lote.map((m) => m.id));
    if (menor >= antes || menor <= 1 || Date.parse(lote[0].data) < limite) break;
    antes = menor;
  }
  return [...mensagens.values()].sort((a, b) => b.id - a.id).slice(0, maximo);
}
