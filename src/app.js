const app = document.getElementById('app'), pop = document.getElementById('pop');
const total = MODS.reduce((n, m) => n + m.steps.length, 0);
const doneIn = m => m.steps.filter((_, i) => S.done[`${m.id}.${i}`]).length;
const bar = p => `<div class="bar"><i style="--p:${p / 100}"></i></div>`;
const pct = () => Math.round(MODS.reduce((n, m) => n + doneIn(m), 0) / total * 100);

function home(el) {
  let next = null;
  for (const m of MODS) { const i = m.steps.findIndex((_, i) => !S.done[`${m.id}.${i}`]); if (i >= 0) { next = `#/${m.id}/${i}`; break; } }
  const fresh = pct() === 0, now = next?.split('/')[1];
  const row = (v, n, t, d, st, c = '') => `<li><button class="mod ${c}" data-a="go" data-v="${v}"><span class="num">${n}</span><span><b>${t}</b><span class="small">${d}</span></span><span class="st">${st}</span></button></li>`;
  el.innerHTML = `<div class="home"><section class="intro"><h1>${fresh ? 'Seu primeiro emprego em DevOps começa em uma pastelaria' : 'Bom ver você de novo'}</h1>
    <p class="lead">${fresh ? 'Você é júnior na PastelApp e vai aprender Docker e Kubernetes mexendo nas coisas. Não precisa saber nada antes, nem instalar nada. Aqui, quebrar é permitido.' : `Você já completou ${pct()}% das lições.`}</p>
    <div class="row"><a class="btn main" href="${next || '#/prova'}">${fresh ? 'Começar' : next ? 'Continuar de onde parei' : 'Fazer a prova final'}</a>${fresh && S.best === null ? '' : btn('reset', ':i-refresh-cw: Recomeçar do zero')}</div></section>
    <div><ol class="prog">${MODS.map((m, i) => { const n = doneIn(m), all = m.steps.length; return row(m.id + '/0', i + 1, m.t, m.d, n === all ? ':i-check: Completo' : `${n} de ${all} lições`, m.id === now ? 'now' : ''); }).join('')}</ol>
    <ul class="prog tools">${row('prova', ':i-graduation-cap:', 'Prova final', PROVA.length + ' perguntas no estilo de entrevista', S.best === null ? '' : `Melhor nota: ${S.best}%`)}${row('entrevista', ':i-mic:', 'Treino de entrevista', 'Responda em voz alta e compare', '')}${row('glossario', ':i-book-open:', 'Glossário', 'Todas as palavras difíceis, explicadas', '')}</ul></div></div>`;
  on(el, {
    go(v) { location.hash = '#/' + v; },
    reset() {
      if (!confirm('Recomeçar o curso do zero? Seu progresso e a nota da prova serão apagados.')) return;
      S = { done: {}, best: null }; save(); render();
    },
  });
}

// ---------- pedir ajuda a uma IA ----------
const IA = {
  'Explique do zero': () => `Explique nesta ordem:
1. O que é.
2. Que problema resolve e o que aconteceria sem isso.
3. Uma comparação com o dia a dia.
4. Um exemplo pequeno, passo a passo.
No fim, me faça uma pergunta para ver se eu entendi.`,
  'Desenhe para mim': s => `Aprendo melhor vendo. Faça um diagrama com caixas e setas, mostrando: ${s.ia[1]}.
Numere os passos e, embaixo, diga o que acontece em cada um e por quê.
Se você conseguir criar imagens, gere também uma ilustração simples, com poucas palavras e em português.
Depois, mostre o mesmo desenho quando algo dá errado: o que quebra e onde.`,
  'Por que isso acontece?': () => `Quero entender a causa, e não decorar. Explique como uma corrente: "isto acontece, por isso aquilo acontece".
Em cada passo, responda "por que é assim?".
Depois, diga o que mudaria se uma das partes não existisse.`,
  'Me teste': () => `Ainda não me explique nada. Faça 5 perguntas, uma de cada vez, da mais fácil até uma de entrevista de emprego.
Espere a minha resposta antes de continuar. Se eu errar, dê uma dica e me deixe tentar de novo. Depois, explique o motivo.`,
};
function ajuda(el, s) {
  let k = 'Explique do zero', d = '';
  el.innerHTML = `<summary>:i-bot: Não entendeu? Peça ajuda a uma IA</summary>
    <p>Escolha o tipo de ajuda, copie o texto e cole em uma IA, como ChatGPT, Claude ou Gemini.</p><div class="row ks"></div>
    <label>Sua dúvida, se tiver uma:<br><input type="text" data-a="d" placeholder="Exemplo: não entendi a parte das setas"></label>
    <label>Texto para copiar:<textarea rows="11" spellcheck="false"></textarea></label>${btn('copy', ':i-clipboard-list: Copiar o texto', { c: 'main' })}<div class="fb" aria-live="polite"></div>
    <p><b>Dicas para a IA desenhar melhor</b></p><ul><li>Desenho confuso? Peça: "refaça com no máximo 5 caixas".</li><li>Quer uma imagem? Peça: "gere uma imagem disso, como um quadrinho".</li><li>Apareceu um código que começa com <code>graph</code> ou <code>flowchart</code>? Cole em <code>mermaid.live</code> para ver o desenho.</li><li>Ainda difícil? Peça: "explique usando uma pastelaria".</li></ul>
    <p class="small">IAs também erram. Se algo contrariar a lição, pergunte de novo ou confira com alguém. Nunca cole senhas nem dados de uma empresa.</p>`;
  const ta = el.querySelector('textarea');
  const draw = () => {
    paint(el.querySelector('.ks'), Object.keys(IA).map(x => btn('k', x, { v: x, c: x === k ? 'on' : '' })).join(''));
    ta.value = `Sou iniciante total em tecnologia e estudo para ser DevOps júnior. Responda em português do Brasil, com palavras simples, e explique cada termo técnico na primeira vez que ele aparecer.

Estou estudando: ${s.ia[0]}.${d.trim() ? `\nMinha dúvida: ${d.trim()}` : ''}

${IA[k](s)}`;
  };
  on(el, {
    k(v) { k = v; draw(); }, d(v) { d = v; draw(); },
    async copy() {
      let ok = true;
      try { await navigator.clipboard.writeText(ta.value); } catch { ta.select(); ok = document.execCommand('copy'); }
      el.querySelector('.fb').innerHTML = ok ? msg(':i-check: Copiado. Agora cole na conversa com a IA.', 'ok') : msg('O texto está selecionado. Aperte Ctrl+C para copiar.');
    },
  });
  draw();
}

function lesson(el, m, i) {
  const s = m.steps[i], key = `${m.id}.${i}`, last = i === m.steps.length - 1, mi = MODS.indexOf(m);
  const next = !last ? `#/${m.id}/${i + 1}` : MODS[mi + 1] ? `#/${MODS[mi + 1].id}/0` : '#/prova';
  el.innerHTML = `<span class="small">Módulo ${mi + 1}: ${m.t}</span><div class="steps">${m.steps.map((x, j) => `<button data-a="go" data-v="${j}" aria-label="Lição ${j + 1}: ${esc(x.t)}" title="${esc(x.t)}">${j + 1}</button>`).join('')}</div>
    <div class="lesson ${s.txt || s.c ? '' : 'solo'}"><div class="brief"><h1>${s.t}</h1>${s.txt ? `<div class="txt">${fmt(s.txt)}</div>` : ''}${s.ana ? `<div class="ana">:i-lightbulb:<p>${fmt(s.ana)}</p></div>` : ''}
    ${s.c ? `<div class="cards">${s.c.map(([e, q, a]) => `<div><h2>${e} ${q}</h2><p>${fmt(a)}</p></div>`).join('')}</div>` : ''}</div>
    <div class="bench"><div class="stage"><div class="missao"></div><div class="w"></div></div>
    <div class="after"><div>${fmt(s.after)}</div>${s.pq ? `<h2>Por que isso acontece?</h2><div>${fmt(s.pq)}</div>` : ''}${s.fig ? `<div class="fig">${s.fig.map(x => x.length === 1 ? `<b>${x}</b>` : `<span>${x}</span>`).join('')}</div>` : ''}</div>
    <details class="ia"></details>
    <div class="nav"><a class="btn" href="${i ? `#/${m.id}/${i - 1}` : '#/'}">Voltar</a><a class="btn nx" href="${next}"></a></div></div></div>`;
  const draw = () => {
    const ok = S.done[key];
    el.querySelector('.missao').className = 'missao' + (ok ? ' ok' : '');
    el.querySelector('.missao').innerHTML = `<span>${ok ? ':i-check:' : ':i-target:'}</span><span>${s.m}</span>`;
    el.querySelector('.after').classList.toggle('show', !!ok);
    const nx = el.querySelector('.nx'); nx.classList.toggle('main', !!ok);
    nx.textContent = !ok ? 'Pular por enquanto' : !last ? 'Próxima lição' : MODS[mi + 1] ? 'Próximo módulo' : 'Ir para a prova final';
    el.querySelectorAll('.steps button').forEach((b, j) => { b.className = (S.done[`${m.id}.${j}`] ? 'done ' : '') + (j === i ? 'cur' : ''); });
    const p = document.querySelector('header .bar i'); p.style.setProperty('--p', pct() / 100); document.querySelector('header .pct').textContent = pct() + '%';
  };
  ajuda(el.querySelector('.ia'), s);
  on(el.querySelector('.steps'), { go(j) { location.hash = `#/${m.id}/${j}`; } });
  s.w(el.querySelector('.w'), () => { if (!S.done[key]) { S.done[key] = 1; save(); draw(); } });
  draw();
}

function render() {
  stopTimers(); pop.hidden = true;
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/'), m = MODS.find(x => x.id === a);
  app.innerHTML = `<header><button class="logo" data-home><svg viewBox="0 0 28 28" aria-hidden="true"><path class="mark-a" d="M0 0h28v28H0z"/><path class="mark-b" d="M3 19a11 11 0 0 1 22 0z"/></svg>DevOps do Zero</button>${bar(pct())}<span class="pct">${pct()}%</span></header><main></main>`;
  const el = app.querySelector('main');
  if (m) lesson(el, m, Math.min(Math.max(0, +b || 0), m.steps.length - 1));
  else if (a === 'prova') { el.innerHTML = '<div class="page"></div>'; prova(el.firstChild); }
  else if (a === 'entrevista') el.innerHTML = `<div class="page"><h1>Treino de entrevista</h1><p class="lead">Leia a pergunta, responda <b>em voz alta</b> e só então abra o exemplo. Use as suas palavras; decorar soa falso.</p><div class="list">${FICHAS.map(([q, r]) => `<details><summary>${q}</summary><p>${r}</p></details>`).join('')}</div></div>`;
  else if (a === 'glossario') el.innerHTML = `<div class="page"><h1>Glossário</h1><dl class="gloss">${Object.keys(G).sort((x, y) => x.localeCompare(y, 'pt-BR')).map(k => `<dt>${k}</dt><dd>${G[k]}</dd>`).join('')}</dl></div>`;
  else home(el);
  scrollTo(0, 0);
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-g]');
  if (e.target.closest('[data-home]')) location.hash = '#/';
  pop.hidden = !g;
  if (g) pop.innerHTML = `<b>${g.dataset.g}</b>: ${G[g.dataset.g]}`;
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') pop.hidden = true; });
addEventListener('hashchange', render);
render();
