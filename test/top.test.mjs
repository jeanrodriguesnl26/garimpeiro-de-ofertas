import assert from 'node:assert/strict';
import test from 'node:test';
import { paginaTop, validas } from '../src/top.mjs';

const produto = (id, extra = {}) => ({ id, nome: `Produto ${id}`, preco: 100, aPartirDe: false, desconto: 10, prova: 'Nota 4,9 · 500+ vendidos', link: `https://s.shopee.com.br/abc${id}`, foto: `${id}.jpg`, ...extra });
const lista = (dia, produtos = [produto(1)]) => ({ dia, titulo: 'Fogão', comparados: 20, consulta: `${dia}T10:15`, produtos });
const config = { nome: 'Teste', linkGrupo: 'https://chat.whatsapp.com/x' };

test('lista com link que não é de afiliado ou foto estranha fica de fora', () => {
  assert.equal(validas({ listas: [lista('2026-12-29', [produto(1, { link: 'https://exemplo.com/x' })]), lista('2026-12-28', [produto(1, { foto: '../x.jpg' })])] }).length, 0);
  assert.equal(validas(undefined).length, 0);
});

test('a mais nova vem primeiro, e lista velha não mostra preço', () => {
  const listas = validas({ listas: [lista('2026-12-28', [produto(2, { preco: 777 })]), lista('2026-12-29')] });
  assert.deepEqual(listas.map((l) => l.dia), ['2026-12-29', '2026-12-28']);
  const html = paginaTop({ config, listas, hoje: '2026-12-29' });
  assert.match(html, /R\$\s100,00/); assert.doesNotMatch(html, /777,00/);
  assert.match(html, /rel="sponsored nofollow noopener"/); assert.match(html, /Publicidade: os links são de afiliado/);
});

test('texto da lista não vira código, e sem lista a página continua de pé', () => {
  assert.doesNotMatch(paginaTop({ config, listas: [lista('2026-12-29', [produto(1, { nome: '<script>x</script>' })])], hoje: '2026-12-29' }), /<script>/);
  assert.match(paginaTop({ config, listas: [], hoje: '2026-12-29' }), /ainda não saiu/);
});
