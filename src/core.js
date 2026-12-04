// ---------- estado salvo no navegador ----------
const KEY = 'devops-do-zero';
let S = { done: {}, best: null };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

const MODS = [];
const mod = m => MODS.push(m);

// ---------- temporizadores: todos param ao trocar de tela ----------
let timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const every = (fn, ms) => timers.push(setInterval(fn, ms));
const stopTimers = () => { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; };

// ---------- utilidades ----------
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const rid = (n = 5) => Array.from({ length: n }, () => pick('bcdfghjklmnpqrstvwxz2456789')).join('');
const btn = (a, label, o = {}) => `<button class="btn ${o.c || ''}" data-a="${a}" ${o.v !== undefined ? `data-v="${o.v}"` : ''} ${o.off ? 'disabled' : ''}>${label}</button>`;
const msg = (t, c = '') => `<p class="msg ${c}" aria-live="polite">${t}</p>`;
const pod = (label, c = '', k = '') => `<span class="pod ${c}" data-k="${k || label.replace(/<[^>]*>/g, '').trim()}">${label}</span>`;
const meter = (pct, bad) => `<div class="meter ${bad ? 'bad' : ''}"><i style="--p:${Math.max(0, Math.min(100, pct)) / 100}"></i></div>`;

// [[termo]] ou [[termo|texto]] vira um botão que explica a palavra
const fmt = s => s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, k, t) => `<button class="g" data-g="${k}">${t || k}</button>`);

// Redesenha sem perder o foco do teclado e sem repetir a animação do que já estava na tela
function paint(el, html) {
  const f = el.contains(document.activeElement) ? document.activeElement.dataset : null;
  const old = new Set([...el.querySelectorAll('[data-k]')].map(x => x.dataset.k));
  el.innerHTML = html;
  el.querySelectorAll('[data-k]').forEach(x => { if (old.has(x.dataset.k)) x.style.animation = 'none'; });
  if (f && f.a) [...el.querySelectorAll('[data-a]')].find(x => x.dataset.a === f.a && x.dataset.v === f.v)?.focus({ preventScroll: true });
}

// Liga botões, seletores e controles com data-a às suas ações
function on(el, acts) {
  el.addEventListener('click', e => {
    const b = e.target.closest('button[data-a]');
    if (b && !b.disabled) acts[b.dataset.a]?.(b.dataset.v, b);
  });
  el.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.a) acts[t.dataset.a]?.(t.type === 'checkbox' ? t.checked : t.value, t);
  });
}

// Pacote que viaja de um ponto a outro; se bloqueado, para no meio
const track = (a, b, st) => `<div class="trk"><span>${a}</span><div class="road ${st || ''}"><i></i></div><span>${b}</span></div>`;

// ---------- perguntas com dica e nova tentativa; a primeira opção é a certa ----------
const quiz = qs => (el, done) => {
  let left = qs.length;
  el.innerHTML = qs.map((q, i) => `<div class="q" data-i="${i}"><b>${i + 1}. ${q.q}</b>${shuffle(q.o.map((t, j) => `<button class="opt" data-a="o" data-v="${j}">${t}</button>`)).join('')}<div></div></div>`).join('');
  on(el, {
    o(v, b) {
      const box = b.closest('.q'), q = qs[box.dataset.i], out = box.lastElementChild;
      if (v === '0') {
        b.classList.add('ok');
        box.querySelectorAll('.opt').forEach(x => x.disabled = true);
        out.innerHTML = msg(':i-check: ' + q.e, 'ok');
        if (!--left) done();
      } else {
        b.classList.add('bad'); b.disabled = true;
        out.innerHTML = msg('Ainda não. Dica: ' + q.h, 'bad');
      }
    },
  });
};

// ---------- ligar descrição à resposta ----------
const match = (rows, opts) => (el, done) => {
  const ok = new Set();
  el.innerHTML = shuffle(rows.map((r, i) => `<div class="match"><label for="m${i}">${r[0]}</label><select id="m${i}" data-a="m"><option value="">Escolha…</option>${opts.map(o => `<option>${o}</option>`).join('')}</select></div>`)).join('') + '<div class="fb"></div>';
  on(el, {
    m(v, s) {
      if (!v) return;
      const i = +s.id.slice(1), r = rows[i];
      const fb = el.querySelector('.fb');
      if (v === r[1]) {
        ok.add(i); s.disabled = true; s.closest('.match').classList.add('ok');
        fb.innerHTML = msg(`:i-check: <b>${r[1]}</b>: ${r[2]}`, 'ok');
        if (ok.size === rows.length) done();
      } else fb.innerHTML = msg(`Não é <b>${esc(v)}</b>. Leia a frase de novo e tente outra opção.`, 'bad');
    },
  });
};

// ---------- YAML com lacunas: {{n}} vira um seletor ----------
const yaml = (tpl, blanks, good) => (el, done) => {
  el.innerHTML = `<pre>${esc(tpl).replace(/\{\{(\d)\}\}/g, (_, i) => `<select data-a="s" aria-label="Lacuna ${+i + 1}" data-i="${i}"><option value="">?</option>${blanks[i].o.map(o => `<option>${o}</option>`).join('')}</select>`)}</pre>${btn('go', 'Aplicar no cluster', { c: 'main' })}<div class="fb"></div>`;
  on(el, {
    go() {
      const fb = el.querySelector('.fb');
      const bad = [...el.querySelectorAll('select')].find(s => s.value !== blanks[s.dataset.i].a);
      if (bad) fb.innerHTML = msg(bad.value ? blanks[bad.dataset.i].h : 'Ainda tem lacuna com "?". Preencha todas.', 'bad');
      else { fb.innerHTML = good; done(); }
    },
  });
};

// ---------- terminal de mentira ----------
const term = make => (el, done) => {
  const t = make(), did = new Set(), hist = []; let hi = 0;
  el.innerHTML = `<div class="grid2"><div class="left"><ul class="todo"></ul>${btn('hint', ':i-lightbulb: Mostrar o comando')}<div class="fb"></div></div><div class="view"></div></div>
    <div class="term"><div class="out" tabindex="0" aria-label="Saída do terminal">Digite um comando e aperte Enter. Nada aqui afeta o seu computador.\n</div>
    <form><span>$</span><input type="text" aria-label="Comando" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"><button class="btn on">Enter</button></form></div>`;
  const out = el.querySelector('.out'), inp = el.querySelector('input');
  const cur = () => t.tasks.findIndex((_, i) => !did.has(i));
  const draw = () => {
    const c = cur();
    el.querySelector('.todo').innerHTML = t.tasks.map((k, i) => `<li class="${did.has(i) ? 'done' : ''}">${did.has(i) ? ':i-check:' : i === c ? ':i-arrow-right:' : ':i-square:'} ${i === c ? `<b>${k.t}</b>` : k.t}</li>`).join('');
    paint(el.querySelector('.view'), t.view());
  };
  on(el, { hint() { const c = cur(); el.querySelector('.fb').innerHTML = msg(c < 0 ? 'Você já fez tudo. Explore à vontade.' : `Digite: <code>${esc(t.tasks[c].c)}</code>`); } });
  inp.onkeydown = e => {
    if (e.key === 'ArrowUp' && hi > 0) { inp.value = hist[--hi]; e.preventDefault(); }
    if (e.key === 'ArrowDown' && hi < hist.length) { inp.value = hist[++hi] || ''; e.preventDefault(); }
  };
  el.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const cmd = inp.value.trim().replace(/\s+/g, ' '); inp.value = '';
    if (!cmd) return;
    hist.push(cmd); hi = hist.length;
    const r = cmd === 'clear' ? (out.innerHTML = '', '') : t.run(cmd);
    if (cmd !== 'clear') out.innerHTML += `<b>$ ${esc(cmd)}</b>\n${esc(r)}\n`;
    out.scrollTop = out.scrollHeight;
    const c = cur();
    if (c >= 0 && t.tasks[c].ok(cmd, r)) { did.add(c); el.querySelector('.fb').innerHTML = ''; if (cur() < 0) done(); }
    draw();
  };
  draw();
};

// ---------- glossário ----------
const G = {
  'DevOps': 'Jeito de trabalhar que aproxima quem cria o programa de quem mantém ele no ar, com muita coisa automatizada.',
  'servidor': 'Um computador que fica ligado o tempo todo para atender outras pessoas ou programas.',
  'deploy': 'Colocar uma versão do programa no ar, para os clientes usarem.',
  'rollback': 'Voltar para a versão anterior quando a nova dá problema.',
  'container': 'Um pacote em execução com o programa e tudo que ele precisa. Funciona igual em qualquer máquina com Docker.',
  'Docker': 'Ferramenta que cria e roda containers.',
  'imagem': 'O molde pronto de onde saem os containers. Não muda depois de criada.',
  'Dockerfile': 'Arquivo de texto com a receita para montar uma imagem.',
  'camada': 'Cada pedaço da imagem, criado por uma linha do Dockerfile. O Docker reaproveita as que não mudaram.',
  'máquina virtual': 'Um computador completo simulado dentro de outro, com sistema operacional próprio. Também chamada de VM.',
  'porta': 'Um número que identifica um programa dentro do computador. Se o IP é o endereço do prédio, a porta é o número do apartamento.',
  'Node.js': 'Programa que faz funcionar códigos escritos em JavaScript. Não tem relação com os nodes do Kubernetes.',
  'dependência': 'Código ou programa pronto de que o seu app precisa para funcionar.',
  'banco de dados': 'Programa que guarda as informações do app de forma organizada.',
  'API': 'Parte de um sistema que recebe pedidos de outros programas e responde.',
  'CPU': 'A parte do computador que faz as contas.',
  'memória': 'O espaço que os programas abertos ocupam.',
  'localhost': 'Quer dizer "este computador".',
  'cache': 'Um resultado guardado para não refazer o mesmo trabalho.',
  'volume': 'Espaço para guardar dados fora do container, que continua existindo quando ele é apagado.',
  'registry': 'Depósito online de imagens, como o Docker Hub.',
  'terminal': 'Janela onde você controla o computador digitando comandos.',
  'log': 'O diário do programa: mensagens que ele escreve enquanto funciona.',
  'Kubernetes': 'Sistema que cuida de muitos containers em várias máquinas. Apelido: K8s.',
  'cluster': 'O conjunto de máquinas que o Kubernetes administra como se fosse uma coisa só.',
  'node': 'Uma máquina do cluster. Em português, "nó".',
  'control plane': 'A parte do cluster que toma as decisões. É a gerência.',
  'worker node': 'Máquina do cluster onde os seus programas rodam de verdade.',
  'Pod': 'A menor unidade do Kubernetes: um embrulho com um container dentro (às vezes mais de um).',
  'Deployment': 'Objeto que diz quantas cópias do seu app devem existir e mantém esse número.',
  'réplica': 'Uma cópia igual do mesmo Pod.',
  'Service': 'Endereço fixo que distribui os pedidos entre os Pods, mesmo quando eles são trocados.',
  'YAML': 'Formato de texto usado para descrever o que você quer no Kubernetes. Os espaços no começo da linha importam.',
  'label': 'Etiqueta colada em um objeto, como app=loja. Serve para encontrar e agrupar Pods.',
  'kubectl': 'Programa de terminal para conversar com o Kubernetes.',
  'namespace': 'Uma divisão dentro do cluster, como uma pasta, para separar times ou ambientes.',
  'IP': 'O número que identifica uma máquina ou um Pod na rede.',
  'DNS': 'A agenda de contatos da rede: recebe um nome e devolve o IP.',
  'CoreDNS': 'O programa que faz o papel de DNS dentro do Kubernetes.',
  'CNI': 'Padrão dos plugins de rede do Kubernetes. São eles que dão IP aos Pods e conectam as máquinas.',
  'Network Policy': 'Regra que diz quem pode conversar com um Pod.',
  'DaemonSet': 'Objeto que garante um Pod em cada node.',
  'StorageClass': 'Um tipo de disco disponível no cluster, com o nome do programa que sabe criá-lo.',
  'PVC': 'PersistentVolumeClaim. É o pedido de disco: "preciso de 10 GB do tipo rápido".',
  'PV': 'PersistentVolume. É o disco de verdade, entregue para atender o pedido.',
  'HPA': 'Horizontal Pod Autoscaler. Muda a quantidade de Pods.',
  'VPA': 'Vertical Pod Autoscaler. Muda o tamanho (CPU e memória) de cada Pod.',
  'Cluster Autoscaler': 'Muda a quantidade de nodes do cluster.',
};
