import test from 'node:test';
import assert from 'node:assert/strict';
import { atualizarEstado, doBot, lerMensagem } from '../src/grupo.mjs';
import { inicioDoDia, lerBloco } from '../src/telegram.mjs';

const agora = Date.parse('2026-12-02T12:00:00Z');
const limite = agora - 7 * 86_400_000;
const novo = () => ({ ultimo: 0, mensagens: {} });
/** Grupo falso: `existe` diz quais números têm mensagem; a cada 10 números passa 1 hora. */
const fazerLer = (existe, ultimo, autor = () => 'bot') => async (id) =>
  existe(id) ? { id, data: new Date(agora - ((ultimo - id) / 10) * 3_600_000).toISOString(), texto: 't', links: [], autor: autor(id) } : null;
const ids = (e) => Object.keys(e.mensagens).map(Number);

test('primeira leitura acha a última mensagem em grupos de vários tamanhos', async () => {
  for (const total of [3, 141, 1000, 5237]) {
    const e = await atualizarEstado(novo(), { limite, maximo: 5000, agora, ler: fazerLer((id) => id >= 1 && id <= total, total) });
    assert.equal(e.ultimo, total);
    assert.equal(ids(e).length, Math.min(total, 7 * 24 * 10 + 1));
  }
});

test('depois só lê as novas, mesmo pulando um trecho apagado', async () => {
  const e = await atualizarEstado(novo(), { limite, maximo: 5000, agora, ler: fazerLer((id) => id >= 1 && id <= 100, 100) });
  const existe = (id) => (id >= 1 && id <= 100) || (id >= 200 && id <= 260);
  await atualizarEstado(e, { limite, maximo: 5000, agora, ler: fazerLer(existe, 260) });
  assert.equal(e.ultimo, 260);
  assert.equal(ids(e).length, 161);
});

test('mensagem apagada sai e autor confirmado não se perde', async () => {
  const e = await atualizarEstado(novo(), { limite, maximo: 5000, agora, ler: fazerLer((id) => id >= 1 && id <= 30, 30) });
  await atualizarEstado(e, { limite, maximo: 5000, agora, ler: fazerLer((id) => id >= 1 && id <= 30 && id !== 12, 30, () => '') });
  assert.ok(!ids(e).includes(12));
  assert.equal(e.mensagens[13].autor, 'bot');
});

test('tenta de novo quando falta o autor e não confunde falha com post apagado', async () => {
  const pagina = (autor) => `<div data-post="g/5"><${autor ? `a class="tgme_widget_message_author_name" href="https://t.me/${autor}"` : 'span class="tgme_widget_message_author_name"'}></a>
    <div class="tgme_widget_message_text js-message_text" dir="auto">Oi</div><a class="tgme_widget_message_date" href="x"><time datetime="2026-12-01T12:00:00+00:00"></time></a></div>`;
  const respostas = [pagina(''), pagina('meu_bot')];
  assert.equal((await lerMensagem('g', 5, { baixar: async () => respostas.shift(), pausa: 0 })).autor, 'meu_bot');
  assert.equal((await lerMensagem('g', 5, { baixar: async () => pagina(''), pausa: 0 })).autor, '');
  assert.equal(await lerMensagem('g', 5, { baixar: async () => '<div class="err_message"><div class="tgme_widget_message_error">Post not found</div>', pausa: 0 }), null);
  await assert.rejects(lerMensagem('g', 5, { baixar: async () => '<html>manutenção</html>', pausa: 0 }));
});

test('o dia vira à meia-noite de Brasília', () => {
  const inicio = (d) => new Date(inicioDoDia(Date.parse(d))).toISOString();
  assert.equal(inicio('2026-12-02T15:00:00Z'), '2026-12-02T03:00:00.000Z');
  assert.equal(inicio('2026-12-03T02:59:59Z'), '2026-12-02T03:00:00.000Z');
  assert.equal(inicio('2026-12-03T03:00:00Z'), '2026-12-03T03:00:00.000Z');
});

test('na virada do dia as ofertas de ontem saem e as novas continuam entrando', async () => {
  const ler = fazerLer((id) => id >= 1 && id <= 30, 30);
  const e = await atualizarEstado(novo(), { limite, maximo: 5000, agora, ler });
  await atualizarEstado(e, { limite: agora + 1, maximo: 5000, agora, ler });
  assert.deepEqual([ids(e).length, e.ultimo], [0, 30]);
  await atualizarEstado(e, { limite: agora + 1, maximo: 5000, agora, ler: fazerLer((id) => id >= 1 && id <= 31, 20) });
  assert.deepEqual(ids(e), [31]);
});

test('só aceita o bot; sem autor, exige o modelo completo', () => {
  const ok = (autor, texto) => doBot({ autor, texto }, new Set(['meu_bot']), ['OFERTA', 'Compre aqui']);
  assert.equal(ok('Meu_Bot', 'qualquer'), true);
  assert.equal(ok('', 'OFERTA Compre aqui'), true);
  assert.equal(ok('', 'OFERTA'), false);
  assert.equal(ok('outro', 'OFERTA Compre aqui'), false);
  assert.equal(ok('?', 'OFERTA Compre aqui'), false);
  assert.equal(doBot({ autor: '', texto: 'x' }, new Set(), undefined), false);
});

test('diferencia autor sem usuário de autor não informado', () => {
  const autor = (nome) => lerBloco(`<div data-post="g/5"><span class="tgme_widget_message_author_name"><span dir="auto">${nome}</span></span>
    <a class="tgme_widget_message_date" href="x"><time datetime="2026-12-01T12:00:00+00:00"></time></a></div>`).autor;
  assert.equal(autor('Fulano'), '?');
  assert.equal(autor(''), '');
});
