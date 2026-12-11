// Transforma a mensagem do bot em oferta: título, preços, cupom, loja, links e categoria.
// Regra de ouro: só mostra o que está escrito na mensagem. Na dúvida sobre o preço, deixa sem preço.
import { classificar, semAcento } from './categorias.mjs';

const lojas = [
  ['Shopee', /(^|\.)(shopee\.com\.br|shope\.ee|shp\.ee)$/],
  ['Mercado Livre', /(^|\.)(mercadolivre\.com(\.br)?|mercadolibre\.com|meli\.la)$/],
  ['Amazon', /(^|\.)(amazon\.com(\.br)?|amzn\.to|amzn\.com|a\.co|link\.amazon)$/],
  ['AliExpress', /(^|\.)(aliexpress\.com|aliexpress\.us)$/],
  ['Magalu', /(^|\.)(magazineluiza\.com\.br|magazinevoce\.com\.br|magalu\.com|maga\.lu)$/],
  ['Shein', /(^|\.)(shein\.com(\.br)?|shein\.top)$/],
  ['TikTok Shop', /(^|\.)tiktok\.com$/],
  ['Casas Bahia', /(^|\.)casasbahia\.com\.br$/],
  ['Netshoes', /(^|\.)netshoes\.com\.br$/],
  ['KaBuM!', /(^|\.)kabum\.com\.br$/],
];
const naoELoja = /(^|\.)(ogarimpeirodeofertas\.com\.br|t\.me|telegram\.(me|org)|whatsapp\.com|wa\.me|instagram\.com|facebook\.com|youtube\.com|youtu\.be|linktr\.ee)$/;

export function lojaDoLink(url) {
  let u;
  try { u = new URL(url); } catch { return null; }
  if (!/^https?:$/.test(u.protocol) || naoELoja.test(u.hostname)) return null;
  return lojas.find(([, r]) => r.test(u.hostname))?.[0] ?? 'Loja';
}

export function lerNumero(s) {
  s = s.replace(/[.,]+$/, '');
  const decimalComPonto = /^\d+\.\d{2}$/.test(s);
  return Number(decimalComPonto ? s : s.replace(/\./g, '').replace(',', '.'));
}

export function extrairPrecos(texto) {
  const atuais = [];
  const comCupom = [];
  let antigo = null;
  for (const m of texto.matchAll(/R\$\s*(\d[\d.]*(?:,\d{1,2})?)/gi)) {
    const valor = lerNumero(m[1]);
    const inicioLinha = texto.lastIndexOf('\n', m.index) + 1;
    const antes = semAcento(texto.slice(inicioLinha, m.index)).replace(/[*_`~]/g, '');
    const depois = semAcento(texto.slice(m.index + m[0].length).split('\n')[0].slice(0, 25));
    const apartir = /a partir( de)?\s*:?\s*$/.test(antes);
    // Parcela, valor de cupom, pedido mínimo, frete e economia não são o preço do produto.
    if (!valor || /^\s*(off|de desconto|de cashback|de economia)/.test(depois)) continue;
    if (/(\d\s*x\s*(de\s*)?|parcelas? de|acima de|minim[oa]( de)?|off em|compras? de|frete|economi\w*( de)?|desconto( de)?|cupom( de)?|cashback( de)?|ganhe)\s*:?\s*$/.test(antes)) continue;
    if (!apartir && /(^|[^a-z])(de|era|antes|custava|preco normal|preco antigo)\s*:?\s*$/.test(antes)) { antigo ??= valor; continue; }
    // "Com o cupom ... por: R$ 200" ou "R$ 200 com cupom": só vale para quem usa o cupom.
    const exigeCupom = /cupo(m|ns)/.test(antes) || /^\s*\(?\s*(com|usando|no|aplicando)( o)? cupom/.test(depois);
    (exigeCupom ? comCupom : atuais).push({ valor, apartir, forte: /(por|apenas|agora|hoje|sai|so)\s*:?\s*$/.test(antes) });
  }
  const escolher = (lista) => lista.find((p) => p.forte) ?? lista[0];
  const atual = escolher(atuais) ?? escolher(comCupom);
  if (!atual) return { preco: null, precoAntigo: null, aPartirDe: false, desconto: null, precoComCupom: null, soComCupom: false };
  const soComCupom = !atuais.length;
  const valorCupom = escolher(comCupom)?.valor;
  const precoComCupom = !soComCupom && valorCupom < atual.valor ? valorCupom : null;
  if (antigo !== null && antigo <= atual.valor) antigo = null;
  // "De R$ 1.499 por R$ 14,99" (-99%) é preço "de" inflado pelo vendedor: mostra só o preço atual.
  const inflado = antigo !== null && atual.valor / antigo < 0.1;
  if (inflado) antigo = null;
  const linhaDesconto = texto.split('\n').find((l) => /\d\s*%\s*(off|de desconto)/i.test(l) && !/cupo/i.test(l));
  const desconto = antigo
    ? Math.round((1 - atual.valor / antigo) * 100)
    : inflado ? 0 : +(linhaDesconto?.match(/(\d{1,2})\s*%/)?.[1] ?? 0);
  return { preco: atual.valor, precoAntigo: antigo, aPartirDe: atual.apartir, desconto: desconto || null, precoComCupom, soComCupom };
}

const naoECupom = /^(CUPOM|CUPONS|DESCONTO|FRETE|GRATIS|SHOPEE|AMAZON|MERCADO|MAGALU|LIVRE|LOJA|AQUI|ABAIXO|RESGATE|APLIQUE|PRIME|LINK|SITE|PAGINA|ANUNCIO|PRODUTO|PARA|APLICADO|\d+)$/;

export function extrairCupons(texto) {
  const codigos = [
    ...[...texto.matchAll(/cupo(?:m|ns)(?:\s+de\s+desconto)?[^\p{L}\p{N}\n]*\n?[^\p{L}\p{N}\n]*([\p{L}\p{N}_-]+)/giu)].map((m) => m[1]),
    ...[...texto.matchAll(/`([^`\n]+)`/g)].map((m) => m[1].trim()),
  ];
  return [...new Set(codigos.filter((c) => /^[A-Z0-9_-]{4,20}$/.test(c) && !naoECupom.test(c)))];
}

// Linhas de chamada, que não são o nome do produto.
const chamada = /^(.{0,30} do garimpeiro|(super |mega )?(oferta|promocao|promo|achad(o|inho)s?)( (relampago|do dia|imperdivel|do garimpeiro|shopee|da shopee|amazon|do mercado livre|exclusiva))*|corre+( que.*)?|imperdivel|aproveite?m?( .{0,20})?|garimpei pra voce|olha isso( .{0,12})?|menor preco( .{0,20})?|baixou( .{0,15})?|voltou( .{0,15})?|frete gratis|link( .*)?|compre .*|clique .*|promocao por tempo limitado|publi(cidade)?)$/;

const limpar = (linha) =>
  linha
    .replace(/https?:\/\/\S+|#[\p{L}\p{N}_]+/gu, '')
    .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\u{1F3FB}-\u{1F3FF}‍️⃣*`_~]/gu, '')
    .replace(/\s+/g, ' ')
    .replace(/^[^\p{L}\p{N}]+/u, '')
    .trim();

export function extrairTitulo(texto) {
  for (const linha of texto.split('\n')) {
    // Cabeçalho de campanha entre foguinhos ("🔥 ESQUENTA 12.12 🔥", "🔥 OFERTA DO GARIMPEIRO 🔥") não é o produto.
    if (/^\s*🔥.*🔥\s*$/u.test(linha)) continue;
    const t = limpar(linha)
      .replace(/^(new|novo|nova)\]\s*/i, '')
      .replace(/^(d[eê] uma olhada em\s+|(produto|achado do garimpeiro|achadinho|oferta)\s*:\s*)/i, '')
      .replace(/[\s\-–|:(]*(?:(?<!\p{L})(?:de|por|apenas|s[oó]|a partir)\s*:?\s*)*R\$.*$/iu, '')
      .replace(/[\s:.\-–|]+$/, '');
    const n = semAcento(t).replace(/[^a-z0-9 ]/g, '').trim();
    if ((n.match(/[a-z]/g) ?? []).length < 4 || chamada.test(n)) continue;
    if (/^(cupom|use o cupom|de|por|apenas|preco|valor|loja)\b.{0,25}$/.test(n)) continue;
    return t.length > 160 ? t.slice(0, 157).replace(/\s+\S*$/, '') + '…' : t;
  }
  return null;
}

/** Nota da loja no formato do bot: "⭐ 4.9" */
function lerNota(texto) {
  const nota = Number(texto.match(/⭐\ufe0f?\s*([1-5](?:[.,]\d)?)(?![\d.,])/u)?.[1].replace(',', '.'));
  return nota <= 5 ? nota : null;
}

/** Links extras (listas de produtos) levam como rótulo o texto que vem logo antes deles. */
function rotuloDoLink(texto, url, i) {
  const pos = texto.indexOf(url);
  const antes = pos < 0 ? [] : texto.slice(0, pos).split('\n').map(limpar).filter((l) => /\p{L}{2}/u.test(l));
  return antes.at(-1)?.slice(0, 60) ?? `Opção ${i + 1}`;
}

export function paraOferta(msg) {
  const links = msg.links.map((url) => ({ url, loja: lojaDoLink(url) })).filter((l) => l.loja);
  if (!links.length) return null;
  if (/^[^\p{L}\p{N}\n]*(esgotad[oa]|encerrad[oa]|expirad[oa]|acabou)|(oferta|promo[cç][aã]o)\s+(encerrad|esgotad|expirad|finalizad)/imu.test(msg.texto)) return null;

  const precos = extrairPrecos(msg.texto);
  const soCupom = precos.preco === null && /cupo(m|ns)/i.test(msg.texto);
  const titulo = extrairTitulo(msg.texto) ?? (soCupom ? `Cupom ${links[0].loja}` : null);
  if (!titulo) return null;

  const categoria = soCupom && /cupo(m|ns)/i.test(titulo) ? 'cupons' : classificar(titulo, msg.texto);

  const extras = links.slice(1).map((l, i) => ({ url: l.url, rotulo: rotuloDoLink(msg.texto, l.url, i + 1) }));
  const resgate = extras.find((l) => /cupo(m|ns)/i.test(l.rotulo));

  return {
    id: msg.id,
    data: msg.data,
    foto: msg.foto,
    titulo,
    ...precos,
    cupons: extrairCupons(msg.texto),
    loja: links[0].loja,
    link: links[0].url,
    resgate: resgate?.url ?? null,
    maisLinks: extras.filter((l) => l !== resgate),
    nota: lerNota(msg.texto),
    freteGratis: /frete\s+gr[aá]tis/i.test(msg.texto),
    categoria,
    // Em post de cupom, as regras ("R$ 20 OFF acima de R$ 99") entram no lugar do preço.
    regras: categoria !== 'cupons' ? [] : msg.texto.split('\n')
      .filter((l) => /\d/.test(l) && /\b(off|desconto)\b/i.test(l)).map(limpar).slice(0, 5),
  };
}

/** Converte tudo, do mais novo para o mais antigo, e mantém só o post mais recente de cada produto. */
export function montarOfertas(mensagens) {
  const vistos = new Set();
  return [...mensagens].sort((a, b) => b.id - a.id).map(paraOferta).filter((o) => {
    if (!o) return false;
    const chave = [o.loja, semAcento(o.titulo), ...(o.categoria === 'cupons' ? [...o.cupons, ...o.regras] : [])].join('|');
    return !vistos.has(chave) && vistos.add(chave);
  });
}
