const app = document.getElementById('app'), pop = document.getElementById('pop');
const total = MODS.reduce((n, m) => n + m.steps.length, 0);
const doneIn = m => m.steps.filter((_, i) => S.done[`${m.id}.${i}`]).length;
const bar = p => `<div class="bar"><i style="width:${p}%"></i></div>`;
const pct = () => Math.round(MODS.reduce((n, m) => n + doneIn(m), 0) / total * 100);

function home(el) {
  let next = null;
  for (const m of MODS) { const i = m.steps.findIndex((_, i) => !S.done[`${m.id}.${i}`]); if (i >= 0) { next = `#/${m.id}/${i}`; break; } }
  const fresh = pct() === 0;
  el.innerHTML = `<h1 style="font-size:2rem">${fresh ? 'Seu primeiro emprego em DevOps começa em uma pastelaria' : 'Bom ver você de novo'}</h1>
    <p class="lead">${fresh ? 'Você é júnior na PastelApp e vai aprender Docker e Kubernetes mexendo nas coisas. Não precisa saber nada antes, nem instalar nada. Aqui, quebrar é permitido.' : `Você já completou ${pct()}% das lições.`}</p>
    <a class="btn main" href="${next || '#/prova'}" style="display:inline-block;text-decoration:none">${fresh ? 'Começar' : next ? 'Continuar de onde parei' : 'Fazer a prova final'}</a>
    <div class="mods">${MODS.map((m, i) => `<button class="mod" data-a="go" data-v="${m.id}/0"><span class="ico">${m.ico}</span><b>${i + 1}. ${m.t}</b><span class="small">${m.d}</span>${bar(doneIn(m) / m.steps.length * 100)}<span class="small">${doneIn(m)} de ${m.steps.length} lições</span></button>`).join('')}
    <button class="mod" data-a="go" data-v="prova"><span class="ico">🎓</span><b>Prova final</b><span class="small">${PROVA.length} perguntas no estilo de entrevista${S.best === null ? '' : `. Melhor nota: ${S.best}%`}</span></button>
    <button class="mod" data-a="go" data-v="entrevista"><span class="ico">🎤</span><b>Treino de entrevista</b><span class="small">Responda em voz alta e compare</span></button>
    <button class="mod" data-a="go" data-v="glossario"><span class="ico">📖</span><b>Glossário</b><span class="small">Todas as palavras difíceis, explicadas</span></button></div>`;
  on(el, { go(v) { location.hash = '#/' + v; } });
}

function lesson(el, m, i) {
  const s = m.steps[i], key = `${m.id}.${i}`, last = i === m.steps.length - 1, mi = MODS.indexOf(m);
  const next = !last ? `#/${m.id}/${i + 1}` : MODS[mi + 1] ? `#/${MODS[mi + 1].id}/0` : '#/prova';
  el.innerHTML = `<span class="small">${m.ico} ${m.t}</span><div class="steps">${m.steps.map((x, j) => `<button data-a="go" data-v="${j}" aria-label="Lição ${j + 1}: ${esc(x.t)}" title="${esc(x.t)}"></button>`).join('')}</div>
    <h1>${s.t}</h1><div class="txt">${fmt(s.txt)}</div>${s.ana ? `<div class="ana">💡 ${fmt(s.ana)}</div>` : ''}
    <div class="stage"><div class="missao"></div><div class="w"></div></div><div class="after">${fmt(s.after)}</div>
    <div class="nav"><a class="btn" style="text-decoration:none" href="${i ? `#/${m.id}/${i - 1}` : '#/'}">← Voltar</a><a class="btn nx" style="text-decoration:none" href="${next}"></a></div>`;
  const draw = () => {
    const ok = S.done[key];
    el.querySelector('.missao').className = 'missao' + (ok ? ' ok' : '');
    el.querySelector('.missao').innerHTML = `<span>${ok ? '✅' : '🎯'}</span><span>${s.m}</span>`;
    el.querySelector('.after').classList.toggle('show', !!ok);
    const nx = el.querySelector('.nx'); nx.classList.toggle('main', !!ok);
    nx.textContent = !ok ? 'Pular por enquanto →' : !last ? 'Próxima lição →' : MODS[mi + 1] ? 'Próximo módulo →' : 'Ir para a prova final →';
    el.querySelectorAll('.steps button').forEach((b, j) => { b.className = (S.done[`${m.id}.${j}`] ? 'done ' : '') + (j === i ? 'cur' : ''); });
    const p = document.querySelector('header .bar i'); p.style.width = pct() + '%'; document.querySelector('header .pct').textContent = pct() + '%';
  };
  on(el.querySelector('.steps'), { go(j) { location.hash = `#/${m.id}/${j}`; } });
  s.w(el.querySelector('.w'), () => { if (!S.done[key]) { S.done[key] = 1; save(); draw(); } });
  draw();
}

function render() {
  stopTimers(); pop.hidden = true;
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/'), m = MODS.find(x => x.id === a);
  app.innerHTML = `<div class="toldo"></div><header><button class="logo" data-home>🥟 DevOps do Zero</button>${bar(pct())}<span class="pct">${pct()}%</span></header><main></main>`;
  const el = app.querySelector('main');
  if (m) lesson(el, m, Math.min(Math.max(0, +b || 0), m.steps.length - 1));
  else if (a === 'prova') prova(el);
  else if (a === 'entrevista') el.innerHTML = `<h1>Treino de entrevista</h1><p class="lead">Leia a pergunta, responda <b>em voz alta</b> e só então abra o exemplo. Use as suas palavras; decorar soa falso.</p>${FICHAS.map(([q, r]) => `<details><summary>${q}</summary><p>${r}</p></details>`).join('')}`;
  else if (a === 'glossario') el.innerHTML = `<h1>Glossário</h1>${Object.keys(G).sort((x, y) => x.localeCompare(y, 'pt-BR')).map(k => `<p class="txt"><b>${k}</b>: ${G[k]}</p>`).join('')}`;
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
