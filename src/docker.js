mod({
  id: 'docker', ico: '🍱', t: 'Docker do zero', d: 'O que é um container e como rodar o primeiro',
  steps: [
    {
      t: '"Mas na minha máquina funciona!"',
      txt: `<p>Você acabou de entrar como júnior de [[DevOps]] na <b>PastelApp</b>, um app de entrega de pastel. No primeiro dia, a Bia, que programa o app, reclama: no notebook dela tudo funciona, mas no [[servidor]] não.</p><p>O motivo: cada máquina tem programas e versões diferentes instalados.</p>`,
      m: 'Rode o app direto nas máquinas. Depois, rode dentro de um container.',
      w(el, done) {
        const ms = [['💻', 'Notebook da Bia', 'tem Node 22', 1], ['🗄️', 'Servidor da loja', 'tem Node 14 (antigo)', 0], ['🖥️', 'Máquina de testes', 'não tem Node', 0]];
        let mode = ''; const seen = new Set();
        const draw = () => paint(el, `<div class="row">${btn('r', '▶️ Rodar direto', { v: 'direto' })}${btn('r', '🍱 Rodar em um container', { v: 'box', c: 'main' })}</div>
          <div class="grid3" style="margin-top:14px">${ms.map(([i, n, d, ok]) => { const w = mode === 'box' || ok; return `<div class="box ${mode ? (w ? 'ok' : 'bad') : ''}"><div style="font-size:2.2rem">${i}</div><h3>${n}</h3><span class="small">${d}</span><p>${!mode ? '⏸️ parado' : w ? '✅ Loja no ar' : '❌ Erro: versão errada ou faltando'}</p>${mode === 'box' ? '<div class="layer top">🍱 app + Node 22</div>' : ''}</div>`; }).join('')}</div>`);
        on(el, { r(v) { mode = v; seen.add(v); draw(); if (seen.size === 2) done(); } });
        draw();
      },
      after: 'O [[container]] leva o app <b>junto com tudo que ele precisa</b>. Por isso roda igual nas três máquinas. Elas só precisam ter o [[Docker]].',
      ana: 'Pense em uma <b>marmita</b>: a comida já vai pronta, com talher e tudo. Não importa a cozinha de quem recebe.',
    },
    {
      t: 'Container ou máquina virtual?',
      txt: `<p>Antes dos containers, era comum separar os programas com uma [[máquina virtual]]: um computador inteiro simulado, com sistema operacional próprio. Funciona, mas pesa.</p><p>Containers <b>compartilham</b> o núcleo do sistema da máquina onde estão.</p>`,
      m: 'Coloque 6 apps em cada lado e veja qual servidor lota primeiro.',
      w(el, done) {
        let n = 0;
        const draw = () => {
          const side = (t, gb, ico) => { const fit = Math.min(n, Math.floor(8 / gb)), full = n > fit; return `<div class="box ${full ? 'bad' : ''}"><h3>${t}</h3>${meter(fit * gb / 8 * 100, full)}<span class="small">${(fit * gb).toFixed(1).replace('.', ',')} de 8 GB de memória</span><div class="pods" style="margin-top:8px">${Array.from({ length: n }, (_, i) => i < fit ? pod(ico, '', t + i) : pod('não coube', 'dead', t + i)).join('')}</div></div>`; };
          paint(el, `<div class="row">${btn('add', '+1 app em cada lado', { c: 'main', off: n >= 8 })}${btn('zero', 'Recomeçar')}</div><div class="grid2" style="margin-top:14px">${side('Máquinas virtuais', 2.5, '🧱 sistema + app')}${side('Containers', .5, '🍱 app')}</div><p class="small">Números ilustrativos.</p>`);
        };
        on(el, { add() { n++; draw(); if (n >= 6) done(); }, zero() { n = 0; draw(); } });
        draw();
      },
      after: 'Como não carrega um sistema inteiro, o container gasta menos memória e liga em segundos. A máquina virtual isola mais, então as duas ainda são usadas, muitas vezes juntas.',
    },
    {
      t: 'A imagem é montada em camadas',
      txt: `<p>Um container nasce de uma [[imagem]]. A imagem é montada seguindo uma receita, o [[Dockerfile]]. Cada linha da receita é um passo.</p>`,
      m: 'Monte a imagem linha por linha e ligue 2 containers com ela.',
      w(el, done) {
        const L = [['FROM node:22-alpine', 'Começa de uma base pequena que já tem o Node'], ['WORKDIR /app', 'Entra na pasta /app'], ['COPY package.json .', 'Copia a lista de ingredientes'], ['RUN npm install', 'Instala os ingredientes'], ['COPY . .', 'Copia o código do app'], ['CMD ["node", "server.js"]', 'Anota o que ligar quando o container começar']];
        let n = 0, c = 0;
        const draw = () => paint(el, `<div class="row">${btn('b', n < 6 ? `🔨 Executar a linha ${n + 1}` : 'Imagem pronta ✅', { c: n < 6 ? 'main' : '', off: n > 5 })}${btn('r', '▶️ Ligar um container', { c: n > 5 ? 'main' : '', off: n < 6 || c > 5 })}</div>
          <div class="grid2" style="margin-top:14px"><div class="box"><h3>📦 Imagem pastelapp:1.0</h3>${L.slice(0, n).map((l, i) => `<div class="layer ${i === n - 1 ? 'top' : ''}" data-k="l${i}">${esc(l[0])}</div>`).reverse().join('') || '<span class="small">vazia</span>'}</div>
          <div class="box"><h3>🍱 Containers ligados</h3><div class="pods">${Array.from({ length: c }, (_, i) => pod('loja-' + (i + 1))).join('') || '<span class="small">nenhum ainda</span>'}</div></div></div>
          ${msg(c ? `Containers feitos com esta imagem: ${c}. Ela continua intacta.` : n ? L[n - 1][1] + '.' : 'A imagem começa vazia.')}`);
        on(el, { b() { n++; draw(); }, r() { c++; draw(); if (c >= 2) done(); } });
        draw();
      },
      after: '<b>Imagem</b> é o molde. <b>Container</b> é o que sai do molde e está funcionando. Um molde faz quantos containers você quiser.',
    },
    {
      t: 'A ordem das linhas importa',
      txt: `<p>O Docker guarda cada [[camada]] pronta. Se uma linha muda, ele refaz <b>dela para baixo</b>. Como o código muda todo dia e os ingredientes quase nunca, copiamos o código por último.</p>`,
      m: 'Clique nas linhas na ordem certa para montar o Dockerfile.',
      w(el, done) {
        const L = ['FROM node:22-alpine', 'WORKDIR /app', 'COPY package.json .', 'RUN npm install', 'COPY . .', 'CMD ["node", "server.js"]'];
        const H = ['Toda receita começa pela base.', 'Antes de copiar qualquer coisa, escolha a pasta onde vai trabalhar.', 'Para instalar os ingredientes, o Docker precisa primeiro da lista deles.', 'A lista já está lá. Agora instale o que ela pede.', 'Com tudo instalado, falta copiar o código.', 'Por último, diga o que ligar.'];
        const mix = shuffle(L); let n = 0, m = 'Qual linha vem primeiro?', c = '';
        const draw = () => paint(el, `<div class="row">${mix.map(l => btn('p', `<code>${esc(l)}</code>`, { v: L.indexOf(l), off: L.indexOf(l) < n })).join('')}</div><pre>${esc(L.slice(0, n).join('\n')) || '# seu Dockerfile aparece aqui'}</pre>${msg(m, c)}`);
        on(el, { p(v) { if (+v === n) { n++; m = n < 6 ? 'Isso. E agora?' : 'Dockerfile pronto.'; c = 'ok'; } else { m = 'Ainda não. Dica: ' + H[n]; c = 'bad'; } draw(); if (n === 6) done(); } });
        draw();
      },
      after: 'Agora, quando a Bia mudar só o código, o Docker pula o <code>npm install</code> e a montagem fica bem mais rápida. Isso se chama <b>cache de camadas</b>.',
    },
    {
      t: 'Abrindo uma porta para o container',
      txt: `<p>O container é fechado. O app atende na [[porta]] <b>3000</b>, mas do lado de dentro. Para chegar nele, ligamos uma porta do seu computador a uma porta do container.</p><p>O navegador vai abrir <code>http://localhost:8080</code>. <code>localhost</code> quer dizer "este computador".</p>`,
      m: 'Escolha as duas portas para a loja abrir no navegador.',
      w(el, done) {
        let h = '3000', c = '80', st = '', m = 'Escolha as portas e teste.';
        const sel = (a, v, o, l) => `<label><span class="small">${l}</span><br><select data-a="${a}">${o.map(x => `<option ${x === v ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;
        const draw = () => paint(el, `<div class="row">${sel('h', h, ['3000', '5000', '8080'], 'Porta do computador')}<b>→</b>${sel('c', c, ['80', '3000', '8080'], 'Porta do container')}${btn('t', '🌐 Abrir localhost:8080', { c: 'main' })}</div>
          <pre>docker run -p ${h}:${c} pastelapp:1.0</pre>${track('🌐 Navegador', '🍱 Loja (3000)', st)}${msg(m, st === 'ok' ? 'ok' : st ? 'bad' : '')}`);
        const ch = k => v => { if (k === 'h') h = v; else c = v; st = ''; m = 'Teste de novo.'; draw(); };
        on(el, { h: ch('h'), c: ch('c'), t() {
          if (h !== '8080') { st = 'no'; m = `O navegador bateu na porta 8080, mas você abriu a ${h}. Ninguém atendeu.`; }
          else if (c !== '3000') { st = 'no'; m = `O pedido entrou no container pela porta ${c}, mas o app atende na 3000.`; }
          else { st = 'ok'; m = '🥟 Loja aberta!'; done(); }
          draw();
        } });
        draw();
      },
      after: 'A regra é sempre <code>-p computador:container</code>. Quem está <b>fora</b> vem primeiro.',
    },
    {
      t: 'Onde os dados ficam guardados',
      txt: `<p>Container é descartável: apagar e criar outro é normal. Só que tudo que foi gravado <b>dentro</b> dele vai junto para o lixo. Para guardar de verdade, usamos um [[volume]].</p>`,
      m: 'Anote alguns pedidos e depois troque os containers por novos.',
      w(el, done) {
        let a = 0, b = 0, g = 1, m = 'As duas lojas estão sem pedidos.';
        const draw = () => paint(el, `<div class="row">${btn('p', '📝 Anotar um pedido', { c: 'main' })}${btn('x', '♻️ Trocar os containers', { c: 'bad', off: !b })}</div><div class="grid2" style="margin-top:14px">
          <div class="box"><h3>Sem volume</h3><div class="pods">${pod(`🍱 ${a} pedido(s) dentro`, '', 'a' + g)}</div></div>
          <div class="box"><h3>Com volume</h3><div class="pods">${pod('🍱 loja', '', 'b' + g)}<span class="pod ds" data-k="vol">💾 ${b} pedido(s) no volume</span></div></div></div>${msg(m)}`);
        on(el, { p() { a++; b++; m = 'Pedido anotado nas duas lojas.'; draw(); }, x() { g++; m = `Containers novos. Pedidos que sobraram sem volume: 0. Com volume: ${b}.`; a = 0; draw(); done(); } });
        draw();
      },
      after: 'Guarde esta ideia. No Kubernetes o problema é o mesmo, e a solução se chama PVC. Você vai ver mais para frente.',
    },
    {
      t: 'Levando a imagem até o servidor',
      txt: `<p>A imagem está no notebook da Bia. Para chegar ao servidor, ela passa por um [[registry]], que é um depósito de imagens na internet.</p>`,
      m: 'Leve a imagem até o servidor e ligue a loja.',
      w(el, done) {
        let n = 0, m = 'A imagem só existe no notebook.', c = '';
        const C = [['push', '⬆️ docker push', 'Imagem enviada para o registry.'], ['pull', '⬇️ docker pull', 'O servidor baixou a imagem.'], ['run', '▶️ docker run', '🥟 Loja no ar no servidor!']];
        const E = { pull: 'O registry está vazio. Alguém precisa enviar a imagem primeiro.', run: 'O servidor ainda não tem essa imagem.' };
        const img = pod('📦 pastelapp', 'ds', 'i');
        const draw = () => paint(el, `<div class="row">${C.map((x, i) => btn('c', x[1], { v: i, off: i < n })).join('')}</div><div class="grid3" style="margin-top:14px">
          <div class="box"><h3>💻 Notebook da Bia</h3><div class="pods">${img}</div></div><div class="box"><h3>☁️ Registry</h3><div class="pods">${n > 0 ? img : ''}</div></div><div class="box ${n > 2 ? 'ok' : ''}"><h3>🗄️ Servidor</h3><div class="pods">${n > 1 ? img : ''}${n > 2 ? pod('🍱 loja') : ''}</div></div></div>${msg(m, c)}`);
        on(el, { c(v) { if (+v === n) { m = C[n][2]; c = 'ok'; n++; } else { m = E[C[v][0]]; c = 'bad'; } draw(); if (n === 3) done(); } });
        draw();
      },
      after: '<b>push</b> envia, <b>pull</b> baixa. O registry mais conhecido é o Docker Hub. Na prática, o <code>docker run</code> faz o pull sozinho quando falta a imagem.',
    },
    {
      t: 'Sua vez no terminal',
      txt: `<p>No trabalho, você vai usar o Docker pelo [[terminal]]. Este é de mentira, então pode errar sem medo. O painel mostra o efeito de cada comando.</p>`,
      m: 'Complete a lista de tarefas.',
      w: term(() => {
        const s = dockerSim(), loja = () => s.cs.find(c => c.name === 'loja');
        return { run: s.run, view: s.view, tasks: [
          { t: 'Monte a imagem pastelapp:1.0', c: 'docker build -t pastelapp:1.0 .', ok: () => s.imgs.some(i => i.n === 'pastelapp' && i.t === '1.0') },
          { t: 'Liste as imagens', c: 'docker images', ok: c => c === 'docker images' },
          { t: 'Ligue um container chamado loja, em segundo plano (-d), com a porta 8080 ligada à 3000', c: 'docker run -d -p 8080:3000 --name loja pastelapp:1.0', ok: () => loja()?.d && loja().up && loja().port === '8080:3000' },
          { t: 'Veja os containers ligados', c: 'docker ps', ok: c => /^docker ps/.test(c) },
          { t: 'Leia o log da loja', c: 'docker logs loja', ok: c => c === 'docker logs loja' },
          { t: 'Pare a loja', c: 'docker stop loja', ok: () => !loja()?.up },
          { t: 'Veja todos os containers, até os parados', c: 'docker ps -a', ok: c => c === 'docker ps -a' },
          { t: 'Apague o container', c: 'docker rm loja', ok: () => !loja() },
        ] };
      }),
      after: 'Você acabou de fazer o ciclo completo: montar, ligar, observar, parar e apagar. Esses comandos cobrem boa parte do dia a dia.',
    },
    {
      t: 'O que ficou?',
      txt: '<p>Sem pressa. Errou, aparece uma dica e você tenta de novo.</p>',
      m: 'Acerte as 4 perguntas.',
      w: quiz([
        { q: 'Qual é a diferença entre imagem e container?', o: ['A imagem é o molde; o container é o molde em funcionamento', 'A imagem roda no servidor; o container roda no notebook', 'São dois nomes para a mesma coisa'], h: 'Lembre que você ligou dois containers com uma imagem só.', e: 'Uma imagem pode gerar vários containers.' },
        { q: 'O app atende na porta 80 do container. Você quer abrir em localhost:9000. Qual opção usar?', o: ['-p 9000:80', '-p 80:9000', '-p 80:80'], h: 'Quem está fora vem primeiro.', e: 'Computador à esquerda, container à direita.' },
        { q: 'Você apagou o container do banco de dados e os dados sumiram. O que faltou?', o: ['Um volume', 'Uma porta', 'Um registry'], h: 'Os dados precisavam morar fora do container.', e: 'O volume continua existindo depois que o container é apagado.' },
        { q: 'Por que um container costuma ser mais leve que uma máquina virtual?', o: ['Porque usa o núcleo do sistema da máquina, sem carregar um sistema inteiro', 'Porque o código do app é comprimido', 'Porque ele não usa memória'], h: 'Pense no que cada app carregava no exercício de memória.', e: 'A máquina virtual leva um sistema operacional completo; o container não.' },
      ]),
      after: 'Módulo concluído. Agora imagine cuidar de 50 containers em 10 servidores. É para isso que existe o Kubernetes.',
    },
  ],
});
