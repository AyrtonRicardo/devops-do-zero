const app = document.getElementById('app'), pop = document.getElementById('pop');
const total = MODS.reduce((n, m) => n + m.steps.length, 0);
const doneIn = m => m.steps.filter((_, i) => S.done[`${m.id}.${i}`]).length;
const bar = p => `<div class="bar"><i style="--p:${p / 100}"></i></div>`;
const pct = () => Math.round(MODS.reduce((n, m) => n + doneIn(m), 0) / total * 100);

// ---------- mapa do curso: cada módulo é uma linha e cada lição é uma estação ----------
const ROTA = 'M40 90H500Q525 90 543 108L602 167Q620 185 620 210Q620 235 602 253L593 262Q575 280 550 280H150Q125 280 107 298L98 307Q80 325 80 350Q80 375 98 393L117 412Q135 430 160 430H690';
function mapa(next) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', ROTA);
  const len = path.getTotalLength(), at = n => path.getPointAtLength(n / total * len);
  let n = 0, lines = '', stops = '', here = total;
  MODS.forEach((m, k) => {
    const s = at(n), b = at(n + 1), left = b.x < s.x, side = Math.abs(b.y - s.y) > 9 && left;
    lines += `<path class="ln l${k}" d="${ROTA}" pathLength="${total}" stroke-dasharray="${m.steps.length} ${total}" stroke-dashoffset="${-n}"/>`;
    m.steps.forEach((x, j) => {
      const p = at(n), href = `#/${m.id}/${j}`;
      if (href === next) here = n;
      stops += `<a href="${href}" tabindex="-1" class="ln l${k} ${S.done[`${m.id}.${j}`] ? 'done' : ''}" transform="translate(${p.x} ${p.y})"><title>${esc(x.t)}</title><circle class="hit" r="23"/><circle r="${j ? 8 : 17}"/>${j ? '' : `<text y="6">${k + 1}</text>`}</a>`;
      n++;
    });
    stops += `<text class="nome" x="${s.x + (side ? 30 : left ? 14 : -14)}" y="${s.y + (side ? 14 : -32)}" text-anchor="${left && !side ? 'end' : 'start'}">${m.t}</text>`;
  });
  const p = at(total);
  return `<svg class="mapa" viewBox="0 0 740 480" aria-hidden="true">${lines}${stops}<a href="#/prova" tabindex="-1" class="fimlinha" transform="translate(${p.x} ${p.y})"><title>Prova final</title><circle r="24"/><use href="#i-graduation-cap" x="-14" y="-14" width="28" height="28"/></a>
    <g class="trem" style="offset-path:path('${ROTA}');offset-distance:${here / total * 100}%"><circle r="23"/><use href="#i-train-front" x="-14" y="-14" width="28" height="28"/></g></svg>`;
}

// ---------- comemoração ao terminar um módulo ou passar na prova ----------
function festa() {
  const f = document.createElement('div'); f.className = 'festa'; f.setAttribute('aria-hidden', 'true');
  f.innerHTML = Array.from({ length: 70 }, (_, i) => `<i class="ln l${i % 7}" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.8}s;--r:${Math.random() * 900 - 450}deg"></i>`).join('');
  document.body.append(f); setTimeout(() => f.remove(), 4000);
}

// ---------- tema claro ou escuro: segue o computador até a pessoa escolher ----------
const root = document.documentElement;
const temaBtn = () => {
  const dark = root.dataset.tema === 'escuro', t = dark ? 'Usar tema claro' : 'Usar tema escuro';
  return `<button class="tema" data-tema-troca aria-label="${t}" title="${t}">${dark ? ':i-sun:' : ':i-moon:'}</button>`;
};

function home(el) {
  let next = null;
  for (const m of MODS) { const i = m.steps.findIndex((_, i) => !S.done[`${m.id}.${i}`]); if (i >= 0) { next = `#/${m.id}/${i}`; break; } }
  const fresh = pct() === 0, now = next?.split('/')[1];
  const row = (v, n, t, d, st, steps = '') => `<button class="mod" data-a="go" data-v="${v}"><span class="num">${n}</span><span><b>${t}</b><span class="small">${d}</span>${steps}</span><span class="st">${st}</span></button>`;
  el.className = 'home';
  el.innerHTML = `<div class="hero"><section class="intro"><h1>${fresh ? 'Seu primeiro emprego em DevOps começa em uma pastelaria' : 'Bom ver você de novo'}</h1>
    <p class="lead">${fresh ? 'Você é júnior na PastelApp e vai aprender Docker e Kubernetes mexendo nas coisas. Não precisa saber nada antes, nem instalar nada. Aqui, quebrar é permitido.' : `Você já completou ${pct()}% das lições.`}</p>
    <div class="row"><a class="btn main" href="${next || '#/prova'}">${fresh ? 'Começar' : next ? 'Continuar de onde parei' : 'Fazer a prova final'}</a>${fresh && S.best === null ? '' : btn('reset', ':i-refresh-cw: Recomeçar do zero')}</div></section>${mapa(next)}</div>
    <ol class="prog">${MODS.map((m, i) => { const n = doneIn(m), all = m.steps.length; return `<li class="ln l${i}${m.id === now ? ' now' : ''}">${row(m.id + '/0', i + 1, m.t, m.d, n === all ? ':i-check: Completo' : `${n} de ${all} lições`, `<span class="est">${m.steps.map((_, j) => `<i class="${S.done[`${m.id}.${j}`] ? 'done' : ''}"></i>`).join('')}</span>`)}</li>`; }).join('')}<li>${row('prova', ':i-graduation-cap:', 'Prova final', PROVA.length + ' perguntas no estilo de entrevista', S.best === null ? '' : `Melhor nota: ${S.best}%`)}</li></ol>
    <ul class="prog tools">${[['entrevista', ':i-mic:', 'Treino de entrevista', 'Converse por voz com uma IA ou treine sozinho', ''], ['glossario', ':i-book-open:', 'Glossário', 'Todas as palavras difíceis, explicadas', '']].map(x => `<li>${row(...x)}</li>`).join('')}</ul>`;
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
async function copiar(el) {
  const ta = el.querySelector('textarea'); let ok = true;
  try { await navigator.clipboard.writeText(ta.value); } catch { ta.select(); ok = document.execCommand('copy'); }
  el.querySelector('.fb').innerHTML = ok ? msg(':i-check: Copiado. Agora cole na conversa com a IA.', 'ok') : msg('O texto está selecionado. Aperte Ctrl+C para copiar.');
}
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
    copy: () => copiar(el),
  });
  draw();
}

// ---------- treino de entrevista: por voz com uma IA ou sozinho, com as fichas ----------
function entrevista(el) {
  el.innerHTML = `<h1>Treino de entrevista</h1>
    <section class="stage ia"><h2>:i-mic: Entrevista por voz com uma IA</h2><p>A IA faz o papel do entrevistador, e você responde falando, como em uma entrevista de verdade.</p>
      <label>Assunto:<select data-a="tema"><option value="">Todos os assuntos do curso</option>${MODS.map(m => `<option value="${m.id}">${m.t}</option>`).join('')}</select></label>
      <ol><li>Copie o texto abaixo.</li><li>No celular, abra o app de uma IA que conversa por voz, como ChatGPT, Gemini ou Claude. Cole o texto em uma conversa nova e envie.</li><li>Na mesma conversa, toque no botão de <b>voz</b> e diga: "Pode começar".</li></ol>
      <label>Texto para copiar:<textarea rows="11" spellcheck="false"></textarea></label>${btn('copy', ':i-clipboard-list: Copiar o texto', { c: 'main' })}<div class="fb" aria-live="polite"></div>
      <p class="small">Sem modo de voz? O mesmo texto funciona digitando. IAs também erram: na dúvida, confira na lição.</p></section>
    <h2>Treine sozinho</h2><p>Leia a pergunta, responda <b>em voz alta</b> e só então abra o exemplo. Use as suas palavras; decorar soa falso.</p>
    <div class="list">${FICHAS.map(([q, r]) => `<details><summary>${q}</summary><p>${r}</p></details>`).join('')}</div>`;
  const tema = v => {
    el.querySelector('textarea').value = `Vamos fazer uma entrevista de emprego por voz, em português do Brasil. Você é o entrevistador, e eu sou candidato a uma vaga de DevOps júnior. Estou começando agora e nunca trabalhei na área.

Assuntos da entrevista:
${MODS.filter(m => !v || m.id === v).map(m => `- ${m.t}: ${m.d}`).join('\n')}

Como conduzir:
1. Espere eu dizer "Pode começar". Então se apresente em uma frase e peça para eu me apresentar.
2. Faça 8 perguntas sobre os assuntos acima, uma de cada vez, da mais fácil para a mais difícil. Inclua pelo menos duas situações, como "o site caiu, o que você olha primeiro?".
3. Depois de cada pergunta, pare de falar e espere a minha resposta. Posso demorar para pensar, então não responda por mim.
4. Após cada resposta, diga em até três frases o que ficou bom e o que faltou. Se eu errar ou travar, dê uma dica e me deixe tentar mais uma vez.
5. Fale de um jeito simples e natural, com frases curtas. Não leia listas, códigos nem símbolos em voz alta.
6. Se eu disser "repete", repita a pergunta com outras palavras. Se eu disser "não sei", explique a resposta com um exemplo do dia a dia e siga em frente.

No fim, me dê uma nota de 0 a 10, dois pontos fortes e as duas coisas que eu mais preciso estudar. Seja gentil, mas sincero.

Por enquanto, responda apenas: "Tudo pronto. Ligue o modo de voz e diga: pode começar."`;
    el.querySelector('.fb').innerHTML = '';
  };
  on(el, { tema, copy: () => copiar(el) });
  tema('');
}

function lesson(el, m, i) {
  const s = m.steps[i], key = `${m.id}.${i}`, last = i === m.steps.length - 1, mi = MODS.indexOf(m);
  const next = !last ? `#/${m.id}/${i + 1}` : MODS[mi + 1] ? `#/${MODS[mi + 1].id}/0` : '#/prova';
  el.innerHTML = `<div class="band"><p>Módulo ${mi + 1}: ${m.t}</p><div class="steps">${m.steps.map((x, j) => `<button data-a="go" data-v="${j}" aria-label="Lição ${j + 1}: ${esc(x.t)}" title="${esc(x.t)}"></button>`).join('')}</div></div>
    <div class="lesson ${s.txt || s.c ? '' : 'solo'}"><div class="brief"><h1>${s.t}</h1>${s.txt ? `<div class="txt">${fmt(s.txt)}</div>` : ''}${s.ana ? `<div class="ana">:i-lightbulb:<p>${fmt(s.ana)}</p></div>` : ''}
    ${s.c ? `<div class="cards">${s.c.map(([e, q, a]) => `<div><h2>${e} ${q}</h2><p>${fmt(a)}</p></div>`).join('')}</div>` : ''}</div>
    <div class="bench"><div class="stage"><div class="missao"></div><div class="w"></div></div>
    <div class="after"><div>${fmt(s.after)}</div>${s.pq ? `<h2>Por que isso acontece?</h2><div>${fmt(s.pq)}</div>` : ''}${s.fig ? `<div class="fig">${s.fig.map(x => x.length === 1 ? `<b>${x}</b>` : `<span>${x}</span>`).join('')}</div>` : ''}</div>
    <div class="fim" hidden>:i-trophy:<p><b>Módulo completo!</b> ${MODS[mi + 1] ? `Próxima parada: ${MODS[mi + 1].t}.` : 'Próxima parada: a prova final.'}</p></div>
    <details class="ia"></details>
    <div class="nav"><a class="btn" href="${i ? `#/${m.id}/${i - 1}` : '#/'}">Voltar</a><a class="btn nx" href="${next}"></a></div></div></div>`;
  const draw = () => {
    const ok = S.done[key];
    el.querySelector('.missao').className = 'missao' + (ok ? ' ok' : '');
    el.querySelector('.missao').innerHTML = `<span>${ok ? ':i-check:' : ':i-target:'}</span><span>${s.m}</span>`;
    el.querySelector('.after').classList.toggle('show', !!ok);
    const nx = el.querySelector('.nx'); nx.classList.toggle('main', !!ok);
    nx.textContent = !ok ? 'Pular por enquanto' : !last ? 'Próxima lição' : MODS[mi + 1] ? 'Próximo módulo' : 'Ir para a prova final';
    el.querySelectorAll('.steps button').forEach((b, j) => {
      const d = S.done[`${m.id}.${j}`];
      b.className = (d ? 'done ' : '') + (j === i ? 'cur' : '');
      b.toggleAttribute('aria-current', j === i);
      b.innerHTML = `<span>${j === i ? ':i-train-front:' : d ? ':i-check:' : j + 1}</span>`;
    });
    const p = document.querySelector('header .bar i'); p.style.setProperty('--p', pct() / 100); document.querySelector('header .pct').textContent = pct() + '%';
  };
  ajuda(el.querySelector('.ia'), s);
  on(el.querySelector('.steps'), { go(j) { location.hash = `#/${m.id}/${j}`; } });
  s.w(el.querySelector('.w'), () => { if (!S.done[key]) {
    S.done[key] = 1; save(); draw();
    if (doneIn(m) === m.steps.length) { el.querySelector('.fim').hidden = false; festa(); }
  } });
  draw();
}

function render() {
  stopTimers(); pop.hidden = true;
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/'), m = MODS.find(x => x.id === a);
  app.className = m ? 'ln l' + MODS.indexOf(m) : '';
  app.innerHTML = `<header><button class="logo" data-home><svg viewBox="0 0 28 28" aria-hidden="true"><rect class="mark-a" width="28" height="28" rx="8"/><path class="mark-b" d="M3 19a11 11 0 0 1 22 0z"/></svg>DevOps do Zero</button>${bar(pct())}<span class="pct">${pct()}%</span>${temaBtn()}</header><main></main>`;
  const el = app.querySelector('main');
  if (m) lesson(el, m, Math.min(Math.max(0, +b || 0), m.steps.length - 1));
  else if (a === 'prova') { el.innerHTML = '<div class="page"></div>'; prova(el.firstChild); }
  else if (a === 'entrevista') { el.innerHTML = '<div class="page"></div>'; entrevista(el.firstChild); }
  else if (a === 'glossario') el.innerHTML = `<div class="page"><h1>Glossário</h1><dl class="gloss">${Object.keys(G).sort((x, y) => x.localeCompare(y, 'pt-BR')).map(k => `<dt>${k}</dt><dd>${G[k]}</dd>`).join('')}</dl></div>`;
  else home(el);
  scrollTo(0, 0);
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-g]');
  if (e.target.closest('[data-home]')) location.hash = '#/';
  const t = e.target.closest('[data-tema-troca]');
  if (t) {
    root.dataset.tema = root.dataset.tema === 'escuro' ? 'claro' : 'escuro';
    try { localStorage.setItem('devops-do-zero-tema', root.dataset.tema); } catch {}
    t.outerHTML = temaBtn(); document.querySelector('.tema').focus();
  }
  pop.hidden = !g;
  if (g) pop.innerHTML = `<b>${g.dataset.g}</b>: ${G[g.dataset.g]}`;
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') pop.hidden = true; });
addEventListener('hashchange', render);
render();
