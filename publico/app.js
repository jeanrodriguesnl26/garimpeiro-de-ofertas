const $ = (s) => document.querySelector(s);
const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const POR_SECAO = 10;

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
  for (const a of document.querySelectorAll('.atalhos a')) {
    const total = cards.filter((c) => a.hash === `#${c.secao.id}`).length;
    a.querySelector('b').textContent = `${total} ${total > 1 ? 'achados' : 'achado'}`;
    a.parentElement.hidden = !total;
  }
  for (const s of secoes) {
    s.verTodas.querySelector('b').textContent = s.grade.children.length;
    s.el.hidden = !s.grade.children.length;
  }
  const destaques = $('.destaques');
  if (destaques) {
    for (const el of destaques.querySelectorAll('.card')) if (+el.dataset.hora < hoje) el.remove();
    if (destaques.querySelectorAll('.card').length < 3) destaques.remove();
  }
  if (cards.length) {
    $('#resumo').firstChild.textContent = `${cards.length} ${cards.length > 1 ? 'achados' : 'achado'} de hoje. O último chegou `;
  } else {
    $('#resumo').textContent = 'Os achados de hoje aparecem aqui assim que saírem.';
    $('#vazio strong').textContent = 'Os achados de hoje ainda não saíram.';
    $('#vazio p + p').textContent = 'Entre no grupo para ver primeiro.';
    $('#vazio').hidden = false;
    $('.categorias').hidden = true;
    $('.atalhos')?.remove();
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
  const inicial = porSecao && categoria === 'tudo' && !termos.length;
  for (const el of document.querySelectorAll('.atalhos, .destaques')) el.hidden = !inicial;

  if (porSecao) {
    const limitar = categoria === 'tudo' && !termos.length;
    for (const s of secoes) {
      const daSecao = visiveis.filter((c) => c.secao === s);
      s.grade.replaceChildren(...daSecao.slice(0, limitar ? POR_SECAO : undefined).map((c) => c.el));
      s.verTodas.hidden = !limitar;
      s.el.classList.toggle('em-trilho', limitar);
      s.grade.scrollLeft = 0;
      s.el.hidden = !daSecao.length;
    }
  } else {
    for (const s of secoes) s.el.hidden = true;
    $('#lista-unica').replaceChildren(...visiveis.sort(ordenar[ordem]).map((c) => c.el));
  }
  $('#lista-unica').hidden = porSecao;
  requestAnimationFrame(atualizarSetas);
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
    // Ao escolher uma categoria, leva direto às ofertas dela.
    if (scrollY > topo || categoria !== 'tudo') scrollTo({ top: topo });
  });
}

// Setas das fileiras (no computador): só aparecem quando há mais cards para os lados.
function atualizarSetas() {
  for (const s of document.querySelectorAll('.destaques, section.em-trilho')) {
    const grade = s.querySelector('.grade');
    const setas = s.querySelector('.setas');
    if (!setas) continue;
    setas.hidden = grade.scrollWidth <= grade.clientWidth + 2;
    const [antes, depois] = setas.querySelectorAll('button');
    antes.disabled = grade.scrollLeft < 4;
    depois.disabled = grade.scrollLeft + grade.clientWidth >= grade.scrollWidth - 4;
  }
}
addEventListener('resize', atualizarSetas);
document.addEventListener('scroll', (e) => { if (e.target.classList?.contains('grade')) atualizarSetas(); }, true);
atualizarSetas();

// Setas das fileiras (no computador)
document.addEventListener('click', (e) => {
  const seta = e.target.closest('[data-rolar]');
  if (!seta) return;
  const grade = seta.closest('section').querySelector('.grade');
  grade.scrollBy({ left: +seta.dataset.rolar * grade.clientWidth * 0.9, behavior: 'smooth' });
});

// Botão do grupo VIP que acompanha a rolagem no celular
const flutuante = $('.vip-flutuante');
if (flutuante && 'IntersectionObserver' in window) {
  const vistos = new Set();
  // Some enquanto o topo, a faixa do VIP ou o rodapé estão na tela (já têm o botão).
  const alvos = [$('.topo'), $('.vip'), $('footer')].filter(Boolean);
  const obs = new IntersectionObserver((itens) => {
    for (const i of itens) i.isIntersecting ? vistos.add(i.target) : vistos.delete(i.target);
    flutuante.hidden = vistos.size > 0;
  });
  for (const a of alvos) obs.observe(a);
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
