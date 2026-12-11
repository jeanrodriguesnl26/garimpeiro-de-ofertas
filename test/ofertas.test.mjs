import test from 'node:test';
import assert from 'node:assert/strict';
import { extrairMensagens } from '../src/telegram.mjs';
import { extrairCupons, extrairPrecos, extrairTitulo, lerNumero, lojaDoLink, montarOfertas, paraOferta } from '../src/ofertas.mjs';
import { classificar } from '../src/categorias.mjs';

const msg = (texto, links = ['https://s.shopee.com.br/abc']) => ({ id: 1, data: '2026-12-01T12:00:00+00:00', texto, links });

test('lê a página do Telegram', () => {
  const [m] = extrairMensagens(`<div class="tgme_widget_message_wrap"><div data-post="canal/42">
    <a class="tgme_widget_message_photo_wrap x" href="h" style="width:8px;background-image:url('https://cdn/x.jpg')"></a>
    <div class="tgme_widget_message_text js-message_text" dir="auto"><b>Fone</b><br/><s>R&#036; 99,90</s> R&#036; 49,90<br/><code>FONE10</code> <a href="https://s.shopee.com.br/a?x=1&amp;y=2">link</a></div>
    <a class="tgme_widget_message_date" href="x"><time datetime="2026-12-01T12:00:00+00:00"></time></a></div></div>`);
  assert.equal(m.id, 42);
  assert.equal(m.foto, 'https://cdn/x.jpg');
  assert.deepEqual(m.links, ['https://s.shopee.com.br/a?x=1&y=2']);
  const o = paraOferta(m);
  assert.deepEqual([o.titulo, o.preco, o.precoAntigo, o.desconto, o.cupons], ['Fone', 49.9, 99.9, 50, ['FONE10']]);
});

test('números', () => {
  assert.deepEqual(['1.299,90', '1.299', '49.90', '57', '49.'].map(lerNumero), [1299.9, 1299, 49.9, 57, 49]);
});

test('preços', () => {
  const p = (t) => { const r = extrairPrecos(t); return [r.preco, r.precoAntigo]; };
  assert.deepEqual(p('❌ De: R$ 399,99\n✅ Por: R$ 254,99 (-37% OFF)'), [254.99, 399.99]);
  assert.deepEqual(p('De R$ 99 por R$ 49,90 em até 3x de R$ 16,63'), [49.9, 99]);
  assert.deepEqual(p('10x de R$ 12,90\nR$ 129'), [129, null]);
  assert.deepEqual(p('R$ 20 OFF acima de R$ 199'), [null, null]);
  assert.deepEqual(p('A PARTIR DE R$ 57'), [57, null]);
  assert.equal(extrairPrecos('a partir de R$ 57').aPartirDe, true);
  assert.deepEqual(p('De: R$ 40\nPor: R$ 50'), [50, null]);
});

test('cupons', () => {
  assert.deepEqual(extrairCupons('🎯 CUPOM ESTILO15'), ['ESTILO15']);
  assert.deepEqual(extrairCupons('Use o cupom: CASA20'), ['CASA20']);
  assert.deepEqual(extrairCupons('Cupom: `CASAELUZ` e `AE10`'), ['CASAELUZ', 'AE10']);
  assert.deepEqual(extrairCupons('CUPOM NA PÁGINA\nCupom de R$ 20\nCUPOM ABAIXO'), []);
});

test('título ignora chamadas e preço', () => {
  assert.equal(extrairTitulo('Oferta relâmpago ⚡️\n\nDê uma olhada em Tênis Bold Mizuno.\nPor: R$ 10'), 'Tênis Bold Mizuno');
  assert.equal(extrairTitulo('🔥 CORRE!!\n✅ R$ 20\nGarrafa Térmica 1L - por R$ 20'), 'Garrafa Térmica 1L');
  assert.equal(extrairTitulo('https://meli.la/x'), null);
});

test('formato do bot do grupo', () => {
  const o = paraOferta(msg('🔥 BLACK FRIDAY DO GARIMPEIRO 🔥\n\n‼️ RAÇÃO GOLDEN SPECIAL GATO CASTRADO 10KG\n\nCom desconto 🐱\n\n de De R$ 150,56\n💥 Por R$ 134,00 (-11% OFF)\n\n⭐ 4.9\n\n🛒 Compre aqui 👉 https://s.shopee.com.br/abc',
    ['https://s.shopee.com.br/abc', 'https://t.me/ogarimpeironl', 'https://www.instagram.com/ogarimpeironl/']));
  assert.deepEqual([o.titulo, o.precoAntigo, o.preco, o.desconto, o.nota, o.categoria, o.maisLinks.length],
    ['RAÇÃO GOLDEN SPECIAL GATO CASTRADO 10KG', 150.56, 134, 11, 4.9, 'pets', 0]);
  assert.equal(paraOferta(msg('🔥 OFERTA DO GARIMPEIRO 🔥\n👀 Adaptador de Cápsulas\n💥 R$ 10,20')).titulo, 'Adaptador de Cápsulas');
});

test('preço com cupom não toma o lugar do preço normal', () => {
  const o = paraOferta(msg('🔥 OFERTA DO GARIMPEIRO 🔥\n\n🔥 Sanduicheira Inox\n\n💥 R$ 220,06\n\n🎟️ Com o cupom R$ 20 OFF (Todas as lojas) da Shopee por: R$ 200,06\n\n🛒 Compre aqui 👉 https://s.shopee.com.br/a\n\n🎟️ Resgate o cupom aqui: https://s.shopee.com.br/b',
    ['https://s.shopee.com.br/a', 'https://s.shopee.com.br/b']));
  assert.deepEqual([o.preco, o.precoComCupom, o.soComCupom, o.link, o.resgate, o.maisLinks], [220.06, 200.06, false, 'https://s.shopee.com.br/a', 'https://s.shopee.com.br/b', []]);
  const p = (t) => { const r = extrairPrecos(t); return [r.preco, r.precoAntigo, r.precoComCupom, r.soComCupom]; };
  assert.deepEqual(p('De R$ 259,61\nPor R$ 199,90\nCom o cupom R$ 20 OFF por: R$ 179,90'), [199.9, 259.61, 179.9, false]);
  assert.deepEqual(p('Por R$ 99 ou R$ 89 com cupom'), [99, null, 89, false]);
  assert.deepEqual(p('R$ 49,90 com o cupom CASA10'), [49.9, null, null, true]);
  assert.deepEqual(p('R$ 50\nCupom: CASA10'), [50, null, null, false]);
});

test('lojas', () => {
  assert.equal(lojaDoLink('https://s.shopee.com.br/x'), 'Shopee');
  assert.equal(lojaDoLink('https://amzn.to/x'), 'Amazon');
  assert.equal(lojaDoLink('https://shopee.com.br.golpe.com/x'), 'Loja');
  assert.equal(lojaDoLink('https://t.me/x'), null);
  assert.equal(lojaDoLink('javascript:alert(1)'), null);
});

test('categorias', () => {
  const c = (t, texto = '') => classificar(t, texto);
  assert.equal(c('Suporte de Celular para Carro'), 'tecnologia');
  assert.equal(c('Kit 5 Potes Herméticos'), 'cozinha');
  assert.equal(c('Cama para Cachorro'), 'pets');
  assert.equal(c('Conjunto Infantil Verão'), 'infantil');
  assert.equal(c('Monitor digital de pressão arterial de braço'), 'saude');
  assert.equal(c('Monitor Gamer 24'), 'tecnologia');
  assert.equal(c('Base Sabão Líquido Faz 20L'), 'limpeza');
  assert.equal(c('O Diário de Anne Frank - Capa Especial'), 'hobbies');
  assert.equal(c('Trem bala'), 'outros');
  assert.equal(c('Trem bala', 'x #Cozinha'), 'cozinha');
});

test('categorias: casos que já caíram no lugar errado', () => {
  const casos = {
    limpeza: ['Escova 3 Em 1 Vassoura Rodo Gap Limpeza Esfregão Mop Limpa', 'Escova de Silicone 2 em 1 para Vaso Sanitário', 'Mini Aspirador De Pó 3 em 1', 'Pano de Chão Microfibra 60x80cm Automotivo'],
    beleza: ['Escova Secadora Modeladora 3 em 1', 'Água Micelar L\'Oréal 200ml', 'Kit Gota de Colágeno Kokeshi'],
    saude: ['Melatonina Neo Química Com 90 Cápsulas', 'Óleo de Abóbora e Vitamina E 60 Cápsulas Imunidade e Cabelo', 'Balança Digital Smart Bioimpedância'],
    mercado: ['Kit 48 Cápsulas Importadas de Café Bicafé', 'NESCAFÉ DOLCE GUSTO Mochaccino 10 cápsulas', 'PAÇOQUITA C/100 UNID'],
    tecnologia: ['Capa Case Compatível Com Motorola Moto Edge 20', 'HUAWEI Band 10 | Relógio Smartwatch', 'Clipe Anel Luz Pra Selfie Ring Light', 'Suporte De Mesa Para Tv Monitor', 'Rastreador AirTag Localizador GPS Mala Carro Moto Pet Criança'],
    automotivo: ['Espelho Retrovisor Da Motocicleta', 'Piscas Moto Seta Led Sequencial', 'Pneu traseiro para moto 90/90 aro 18', 'Par Palhetas Limpador Parabrisa'],
    calcados: ['Tênis de Corrida Ultraleves', 'Babuche Feminino Confortável'],
    acessorios: ['Guarda Chuva Dupla Face Reforçado', 'Organizador de Mala de Bagagem Viagem Kit 6 Peças Bolsa', 'Relógio Feminino Prova D´agua'],
    moda: ['Calça Jeans Masculina Skinny', 'Kit 5 Cuecas Boxer'],
    hobbies: ['Bainha Mágica Instantanea faça barra', 'Agenda 2027 A5 Florescer /Pet/Travel', 'Caneta Gel Colorgel Canetinhas'],
    infantil: ['Blocos de Montar Carro de Corrida Fórmula 1', 'Saída De Maternidade Menino Com 5 Peças', 'Carrinho de Controle Remoto Ferrari'],
    pets: ['Escova Magica Tira Pelo De Animais Remove Pelos Cães Gatos', 'Bifinho Petisção Sabor Carne 1kg'],
    cozinha: ['Kit Conjunto De 19 Peças Utensílios Cozinha Silicone', '24 PÇS Conjunto de Saco de Confeiteira de Silicone com Bico para Decoração'],
    casa: ['Kit Lavabo Pet Ambar Difusor de Varetas', 'Mini Jesus Sentado 5 cm Enfeite Religioso para Monitor'],
  };
  for (const [esperada, titulos] of Object.entries(casos)) {
    for (const t of titulos) assert.equal(classificar(t, ''), esperada, t);
  }
});

test('cupons diferentes com o mesmo título não se misturam', () => {
  const lista = montarOfertas([
    msg('Novo cupom na Shopee!\n*R$15 off* acima de R$ 149,00\nUse o cupom: *QUERO15*'),
    { ...msg('Novo cupom na Shopee!\nR$10 off acima de R$ 99,00\nUse o cupom: QUERO10'), id: 2 },
  ]);
  assert.deepEqual(lista.map((o) => [o.categoria, o.cupons, o.regras]), [
    ['cupons', ['QUERO10'], ['R$10 off acima de R$ 99,00']],
    ['cupons', ['QUERO15'], ['R$15 off acima de R$ 149,00']],
  ]);
});

test('descarta sem link, esgotado e repetido; guarda links extras', () => {
  assert.equal(paraOferta(msg('Bom dia, pessoal', [])), null);
  assert.equal(paraOferta(msg('ESGOTADO\nFone R$ 10')), null);
  const lista = montarOfertas([msg('Fone X\nR$ 20'), { ...msg('Fone X\nR$ 15'), id: 2 }]);
  assert.deepEqual(lista.map((o) => o.preco), [15]);
  const o = paraOferta(msg('Copos\nR$ 9\nAzul\nhttps://shp.ee/1\nVerde\nhttps://shp.ee/2', ['https://shp.ee/1', 'https://shp.ee/2']));
  assert.deepEqual(o.maisLinks, [{ url: 'https://shp.ee/2', rotulo: 'Verde' }]);
});

test('preço "de" inflado pelo vendedor (-99%) não vira desconto', () => {
  const r = extrairPrecos('Registro Gasolina\n de De R$ 1499,00\n💥 Por R$ 14,99 (-99% OFF)');
  assert.deepEqual([r.preco, r.precoAntigo, r.desconto], [14.99, null, null]);
  const ok = extrairPrecos(' de De R$ 203,14\n💥 Por R$ 56,88 (-72% OFF)');
  assert.deepEqual([ok.preco, ok.precoAntigo, ok.desconto], [56.88, 203.14, 72]);
});

test('categorias: título sem palavra conhecida usa a descrição do post', () => {
  const rodape = '\n\n⚡ Preço e estoque podem mudar a qualquer momento. Corre!\n\n⛏️ Garimpeiro de Ofertas\nMe segue no Instagram';
  assert.equal(classificar('Pomada Buba Care 30g', '🤑 Pomada Buba Care 30g\n\nProteja a pele do bebê contra assaduras' + rodape), 'infantil');
  assert.equal(classificar('Produto Misterioso X', 'Produto Misterioso X\n\nNada a ver com nada' + rodape), 'outros');
  assert.equal(classificar('PACOTE Com 8 Mini Lenços Micelares', ''), 'beleza');
  assert.equal(classificar('Kit Pano Reutilizável Multiuso Scott Duramax', ''), 'limpeza');
  assert.equal(classificar('Registro Gasolina Gerador Motobomba Universal', ''), 'ferramentas');
});

test('modelo novo do bot (campanha "ESQUENTA 12.12")', () => {
  const texto = '🔥 ESQUENTA 12.12 🔥\n\n🤑 Freezer E Conservador Horizontal 411 Litros Fricon\nEspaço de sobra para congelar! ❄️\n\n de De R$ 3933,94\n💥 Por R$ 3422,53 (-13% OFF)\n⭐ 5.0\n\n🛒 Compre aqui: https://s.shopee.com.br/6fjYKXSDD6\n\n⚡ Preço e estoque podem mudar. Corre!\n\n🌐 Mais achados: www.ogarimpeirodeofertas.com.br\n👥 Convide amigos: https://chat.whatsapp.com/EXPHO2QjyDpKNHQq9FoLsV\n📸 Instagram: @ogarimpeironl';
  const o = paraOferta({ id: 1, data: '2026-12-11T22:04:00Z', texto,
    links: ['https://s.shopee.com.br/6fjYKXSDD6', 'http://www.ogarimpeirodeofertas.com.br/', 'https://chat.whatsapp.com/EXPHO2QjyDpKNHQq9FoLsV', 'https://t.me/ogarimpeironl'] });
  assert.equal(o.titulo, 'Freezer E Conservador Horizontal 411 Litros Fricon');
  assert.deepEqual([o.preco, o.precoAntigo, o.desconto, o.nota, o.loja], [3422.53, 3933.94, 13, 5, 'Shopee']);
  assert.deepEqual(o.maisLinks, []);
  assert.equal(o.categoria, 'cozinha');
});
