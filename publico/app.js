const $ = (s) => document.querySelector(s);
const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const POR_SECAO = 8;

// "há 12 min" no lugar da data
const relativo = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto', style: 'short' });
function atualizarHoras() {
  for (const t of document.querySelectorAll('time')) {
    const min = Math.round((Date.now() - new Date(t.dateTime)) / 60000);
    t.title ||= t.textContent;
    t.textContent = (min < 1 ? 'agora mesmo'
      : min < 60 ? relativo.format(-min, 'minute')
      : min < 1440 ? relativo.format(-Math.floor(min / 60), 'hour')
      : relativo.format(-Math.floor(min / 1440), 'day')).replace(/\.$/, '');
  }
}

atualizarHoras();

// Só valem ofertas de hoje (meia-noite de Brasília, UTC-3), mesmo que o site demore a ser atualizado.
const inicioDoDia = () => Math.floor((Date.now() - 10800000) / 86400000) * 86400000 + 10800000;
const hoje = inicioDoDia();
setInterval(() => (inicioDoDia() === hoje ? atualizarHoras() : location.reload()), 60000);

const secoes = [...document.querySelectorAll('section[data-categoria]')].map((el) => ({
  el, id: el.dataset.categoria, grade: el.querySelector('.grade'), verTodas: el.querySelector('.ver-todas'),
}));
const todos = secoes.flatMap((s) =>
  [...s.grade.children].map((el) => ({
    el, secao: s, id: +el.dataset.id, hora: +el.dataset.hora, desconto: +el.dataset.desconto,
    preco: el.dataset.preco ? +el.dataset.preco : Infinity,
    texto: semAcento(el.querySelector('h3').textContent + ' ' + (el.querySelector('.loja')?.textContent ?? '')),
  }))
);

const cards = todos.filter((c) => c.hora >= hoje);
if (cards.length < todos.length) esconderVencidas();

function esconderVencidas() {
  for (const c of todos) if (c.hora < hoje) c.el.remove();
  for (const a of document.querySelectorAll('.categorias a')) {
    const total = cards.filter((c) => a.hash === '#tudo' || a.hash === `#${c.secao.id}`).length;
    a.querySelector('b').textContent = total;
    a.hidden = !total;
  }
  for (const s of secoes) {
    s.verTodas.textContent = `Ver todas as ${s.grade.children.length} ofertas`;
    s.el.hidden = !s.grade.children.length;
  }
  if (cards.length) {
    $('#resumo').firstChild.textContent = `${cards.length} ${cards.length > 1 ? 'achados' : 'achado'} de hoje. O último chegou `;
  } else {
    $('#resumo').textContent = 'Os achados de hoje aparecem aqui assim que saírem.';
    $('#vazio strong').textContent = 'Os achados de hoje ainda não saíram.';
    $('#vazio p + p').textContent = 'Entre no grupo para ver primeiro.';
    $('#vazio').hidden = false;
    $('.categorias').hidden = true;
    $('.controles').hidden = true;
  }
}

const ordenar = {
  recentes: (a, b) => b.id - a.id,
  preco: (a, b) => (a.preco === b.preco ? b.id - a.id : a.preco - b.preco),
  desconto: (a, b) => b.desconto - a.desconto || b.id - a.id,
};

let categoria = 'tudo';
function mostrar() {
  const pedida = location.hash.slice(1);
  if (pedida !== 'ofertas') categoria = secoes.some((s) => s.id === pedida) ? pedida : 'tudo';
  const termos = semAcento($('#busca').value).split(/\s+/).filter(Boolean);
  const ordem = $('#ordem').value;
  const visiveis = cards.filter((c) => (categoria === 'tudo' || c.secao.id === categoria) && termos.every((t) => c.texto.includes(t)));
  const porSecao = ordem === 'categoria';

  if (porSecao) {
    const limitar = categoria === 'tudo' && !termos.length;
    for (const s of secoes) {
      const daSecao = visiveis.filter((c) => c.secao === s);
      s.grade.replaceChildren(...daSecao.slice(0, limitar ? POR_SECAO : undefined).map((c) => c.el));
      s.verTodas.hidden = !limitar || daSecao.length <= POR_SECAO;
      s.el.hidden = !daSecao.length;
    }
  } else {
    for (const s of secoes) s.el.hidden = true;
    $('#lista-unica').replaceChildren(...visiveis.sort(ordenar[ordem]).map((c) => c.el));
  }
  $('#lista-unica').hidden = porSecao;
  $('#vazio').hidden = visiveis.length > 0;
  $('#contagem').textContent = `${visiveis.length} ${visiveis.length === 1 ? 'oferta' : 'ofertas'}`;

  for (const a of document.querySelectorAll('.categorias a')) {
    const ativa = a.hash === `#${categoria}`;
    a.toggleAttribute('aria-current', ativa);
    if (ativa) {
      a.setAttribute('aria-current', 'true');
      const trilho = a.parentElement;
      trilho.scrollTo({ left: a.offsetLeft - (trilho.clientWidth - a.offsetWidth) / 2 });
    }
  }
}

if (cards.length) {
  mostrar();
  $('#busca').addEventListener('input', mostrar);
  $('#ordem').addEventListener('change', mostrar);
  addEventListener('hashchange', () => {
    mostrar();
    const topo = $('#ofertas').getBoundingClientRect().top + scrollY - $('.categorias').offsetHeight;
    if (scrollY > topo) scrollTo({ top: topo });
  });
}

let fimDoRecado;
document.addEventListener('click', async (e) => {
  const botao = e.target.closest('[data-cupom]');
  if (!botao) return;
  const codigo = botao.dataset.cupom;
  let texto = `Cupom ${codigo} copiado. Cole na hora de pagar.`;
  try {
    await navigator.clipboard.writeText(codigo);
  } catch {
    // Navegadores dentro de apps às vezes bloqueiam a cópia: deixa o código selecionado.
    getSelection().selectAllChildren(botao.querySelector('span'));
    texto = `Copie o cupom: ${codigo}`;
  }
  const recado = $('#recado');
  recado.textContent = texto;
  recado.classList.add('visivel');
  clearTimeout(fimDoRecado);
  fimDoRecado = setTimeout(() => recado.classList.remove('visivel'), 3000);
});
