mod({
  id: 'docker', ico: ':i-container:', t: 'Docker do zero', d: 'O que é um container e como rodar o primeiro',
  steps: [
    {
      t: '"Mas na minha máquina funciona!"',
      c: [
        [':i-monitor:', 'O que é um servidor?', 'Um computador como o seu, só que fica ligado o tempo todo esperando pedidos. Quando alguém abre o site da PastelApp, é o servidor que responde.'],
        [':i-puzzle:', 'O que é Node.js?', 'É o programa que faz o código da Bia funcionar, assim como um vídeo precisa de um player. Sem ele, ou com uma versão muito antiga, o app não abre.'],
      ],
      pq: 'Um programa quase nunca funciona sozinho: ele usa outros programas e códigos prontos, chamados <b>dependências</b>. A Bia tinha a versão certa do Node.js, o servidor tinha uma antiga e a máquina de testes não tinha nenhuma. O container leva a versão certa junto, e deixa de importar o que está instalado em cada máquina.',
      fig: [':i-receipt-text: Código', '+', ':i-puzzle: Node.js 22', '=', ':i-container: Container'],
      ia: ['por que um programa funciona em um computador e falha em outro, e como os containers do Docker resolvem isso', 'três computadores com versões diferentes do Node.js, antes e depois de usar um container'],
      txt: `<p>Você acabou de entrar como júnior de [[DevOps]] na <b>PastelApp</b>, um app de entrega de pastel. No primeiro dia, a Bia, que programa o app, reclama: no notebook dela tudo funciona, mas no [[servidor]] não.</p><p>O motivo: cada máquina tem programas e versões diferentes instalados.</p>`,
      m: 'Rode o app direto nas máquinas. Depois, rode dentro de um container.',
      w(el, done) {
        const ms = [[':i-laptop:', 'Notebook da Bia', 'tem Node.js 22', 1], [':i-server:', 'Servidor da loja', 'tem Node.js 14 (antigo)', 0], [':i-monitor:', 'Máquina de testes', 'não tem Node.js', 0]];
        let mode = ''; const seen = new Set();
        const draw = () => paint(el, `<div class="row">${btn('r', ':i-play: Rodar direto', { v: 'direto' })}${btn('r', ':i-container: Rodar em um container', { v: 'box', c: 'main' })}</div>
          <div class="grid3">${ms.map(([i, n, d, ok]) => { const w = mode === 'box' || ok; return `<div class="box ${mode ? (w ? 'ok' : 'bad') : ''}"><div class="big">${i}</div><h3>${n}</h3><span class="small">${d}</span><p>${!mode ? ':i-pause: parado' : w ? ':i-check: Loja no ar' : ':i-x: Erro: versão errada ou faltando'}</p>${mode === 'box' ? '<div class="layer top">:i-container: app + Node.js 22</div>' : ''}</div>`; }).join('')}</div>`);
        on(el, { r(v) { mode = v; seen.add(v); draw(); if (seen.size === 2) done(); } });
        draw();
      },
      after: 'O [[container]] leva o app <b>junto com tudo que ele precisa</b>. Por isso roda igual nas três máquinas. Elas só precisam ter o [[Docker]].',
      ana: 'Pense em uma <b>marmita</b>: a comida já vai pronta, com talher e tudo. Não importa a cozinha de quem recebe.',
    },
    {
      t: 'Container ou máquina virtual?',
      c: [
        [':i-memory-stick:', 'O que é memória?', 'É o espaço que os programas abertos ocupam. Quando acaba, a máquina fica lenta ou fecha programas. Por isso cada GB conta.'],
        [':i-settings:', 'O que é sistema operacional?', 'É o Windows, o Linux ou o macOS: o programa principal, que comanda a máquina. O coração dele se chama <b>núcleo</b> (em inglês, kernel).'],
      ],
      pq: 'Cada máquina virtual liga um sistema operacional inteiro só para ela. Três apps, três sistemas ocupando memória. Os containers usam o núcleo que já está ligado na máquina, então quase toda a memória vai para os apps.',
      ia: ['a diferença entre container e máquina virtual, e por que o container gasta menos memória', 'dois servidores lado a lado, cortados em camadas: um com máquinas virtuais e outro com containers'],
      txt: `<p>Antes dos containers, era comum separar os programas com uma [[máquina virtual]]: um computador inteiro simulado, com sistema operacional próprio. Funciona, mas pesa.</p><p>Containers <b>compartilham</b> o núcleo do sistema da máquina onde estão.</p>`,
      m: 'Coloque 6 apps em cada lado e veja qual servidor lota primeiro.',
      w(el, done) {
        let n = 0;
        const draw = () => {
          const side = (t, gb, ico) => { const fit = Math.min(n, Math.floor(8 / gb)), full = n > fit; return `<div class="box ${full ? 'bad' : ''}"><h3>${t}</h3>${meter(fit * gb / 8 * 100, full)}<span class="small">${(fit * gb).toFixed(1).replace('.', ',')} de 8 GB de memória</span><div class="pods">${Array.from({ length: n }, (_, i) => i < fit ? pod(ico, '', t + i) : pod('não coube', 'dead', t + i)).join('')}</div></div>`; };
          paint(el, `<div class="row">${btn('add', '+1 app em cada lado', { c: 'main', off: n >= 8 })}${btn('zero', 'Recomeçar')}</div><div class="grid2">${side('Máquinas virtuais', 2.5, ':i-brick-wall: sistema + app')}${side('Containers', .5, ':i-container: app')}</div><p class="small">Números ilustrativos.</p>`);
        };
        on(el, { add() { n++; draw(); if (n >= 6) done(); }, zero() { n = 0; draw(); } });
        draw();
      },
      after: 'Como não carrega um sistema inteiro, o container gasta menos memória e liga em segundos. A máquina virtual isola mais, então as duas ainda são usadas, muitas vezes juntas.',
    },
    {
      t: 'A imagem é montada em camadas',
      c: [
        [':i-package:', 'Por que preciso de uma imagem?', 'Para não instalar tudo na mão em cada máquina. Você escreve a receita uma vez, e o Docker monta o pacote a partir dela.'],
        [':i-list:', 'O que são os "ingredientes"?', 'São as dependências: códigos prontos, feitos por outras pessoas, que o app usa. A lista fica no arquivo <code>package.json</code>, e o <code>npm install</code> baixa todos.'],
      ],
      pq: 'A imagem não muda depois de pronta. Ao ligar um container, o Docker coloca uma camada fina por cima, onde ele pode trabalhar, sem mexer no molde. Por isso dá para ligar vários containers da mesma imagem, e todos começam iguais.',
      fig: [':i-scroll-text: Dockerfile', '→', ':i-package: Imagem', '→', ':i-container: Containers'],
      ia: ['a diferença entre Dockerfile, imagem, camada e container no Docker', 'um Dockerfile virando uma imagem em camadas, e a imagem dando origem a dois containers'],
      txt: `<p>Um container nasce de uma [[imagem]]. A imagem é montada seguindo uma receita, o [[Dockerfile]]. Cada linha da receita é um passo.</p>`,
      m: 'Monte a imagem linha por linha e ligue 2 containers com ela.',
      w(el, done) {
        const L = [['FROM node:22-alpine', 'Começa de uma base pequena que já tem o Node.js'], ['WORKDIR /app', 'Entra na pasta /app'], ['COPY package.json .', 'Copia a lista de ingredientes'], ['RUN npm install', 'Instala os ingredientes'], ['COPY . .', 'Copia o código do app'], ['CMD ["node", "server.js"]', 'Anota o que ligar quando o container começar']];
        let n = 0, c = 0;
        const draw = () => paint(el, `<div class="row">${btn('b', n < 6 ? `:i-hammer: Executar a linha ${n + 1}` : 'Imagem pronta :i-check:', { c: n < 6 ? 'main' : '', off: n > 5 })}${btn('r', ':i-play: Ligar um container', { c: n > 5 ? 'main' : '', off: n < 6 || c > 5 })}</div>
          <div class="grid2"><div class="box"><h3>:i-package: Imagem pastelapp:1.0</h3>${L.slice(0, n).map((l, i) => `<div class="layer ${i === n - 1 ? 'top' : ''}" data-k="l${i}">${esc(l[0])}</div>`).reverse().join('') || '<span class="small">vazia</span>'}</div>
          <div class="box"><h3>:i-container: Containers ligados</h3><div class="pods">${Array.from({ length: c }, (_, i) => pod('loja-' + (i + 1))).join('') || '<span class="small">nenhum ainda</span>'}</div></div></div>
          ${msg(c ? `Containers feitos com esta imagem: ${c}. Ela continua intacta.` : n ? L[n - 1][1] + '.' : 'A imagem começa vazia.')}`);
        on(el, { b() { n++; draw(); }, r() { c++; draw(); if (c >= 2) done(); } });
        draw();
      },
      after: '<b>Imagem</b> é o molde. <b>Container</b> é o que sai do molde e está funcionando. Um molde faz quantos containers você quiser.',
    },
    {
      t: 'A ordem das linhas importa',
      c: [
        [':i-archive:', 'O que é cache?', 'É guardar um resultado pronto para não refazer o trabalho. Como deixar a massa do pastel preparada na geladeira.'],
        [':i-timer:', 'Por que me importar com isso?', 'O time monta a imagem várias vezes por dia. Com uma ordem ruim, todo mundo espera a instalação de novo a cada mudança no código.'],
      ],
      pq: 'Cada camada é montada em cima da anterior. Se uma muda, o Docker não tem como garantir que as seguintes continuam certas, então refaz todas elas. Deixando por último o que muda mais, sobra pouca coisa para refazer.',
      ia: ['como funciona o cache de camadas do Docker e por que o package.json é copiado antes do resto do código', 'duas pilhas de camadas, uma com ordem boa e outra com ordem ruim, marcando quais são refeitas quando só o código muda'],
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
      c: [
        [':i-door-open:', 'O que é uma porta?', 'Um número que identifica um programa dentro do computador. Imagine um prédio: o [[IP]] é o endereço do prédio, e a porta é o número do apartamento.'],
        [':i-circle-question-mark:', 'Por que preciso disso?', 'Sem o número, o pedido chegaria ao prédio sem saber em qual apartamento tocar. Site, e-mail e banco de dados podem morar na mesma máquina porque cada um tem a sua porta.'],
        [':i-eye:', 'Por que nunca vi uma?', 'Porque o navegador esconde. Em sites com <code>https</code>, ele usa a porta 443 sozinho. Você só escreve o número quando é outro, como em <code>localhost:8080</code>.'],
      ],
      pq: 'O container tem uma rede própria, separada da rede do computador. O app atende na 3000 lá dentro, mas de fora ninguém enxerga. O <code>-p 8080:3000</code> cria uma passagem: o que chega na 8080 do computador é entregue na 3000 do container. Com um número errado, o pedido bate em uma porta onde ninguém atende.',
      fig: [':i-globe: Navegador', '→', ':i-door-open: 8080 do computador', '→', ':i-door-open: 3000 do container', '→', ':i-store: Loja'],
      ia: ['o que é uma porta de rede, por que ela existe e o que faz o comando docker run -p 8080:3000', 'um prédio em que o endereço é o IP e cada apartamento é uma porta, e depois o caminho do navegador até o app dentro do container'],
      txt: `<p>Um computador roda vários programas ao mesmo tempo. Quando chega um pedido pela rede, como ele sabe a qual programa entregar? Pelo número da [[porta]].</p><p>O container também tem portas, mas do lado de dentro. A loja atende na <b>3000</b> do container, e o seu navegador vai abrir <code>http://localhost:8080</code>. <code>localhost</code> quer dizer "este computador", e <b>8080</b> é a porta. Falta ligar uma na outra.</p>`,
      m: 'Bata em algumas portas para ver quem atende. Depois, escolha as duas portas que fazem a loja abrir no navegador.',
      w(el, done) {
        let h = '3000', c = '80', st = '', m = 'Escolha as portas e teste.', k = '';
        const A = { 443: ':i-globe: O site atendeu.', 25: ':i-mail: O e-mail atendeu.', 5432: ':i-database: O banco de dados atendeu.', 9999: ':i-volume-x: Ninguém atende aqui. Nenhum programa está usando esta porta.' };
        const sel = (a, v, o, l) => `<label><span class="small">${l}</span><br><select data-a="${a}">${o.map(x => `<option ${x === v ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;
        const draw = () => paint(el, `<div class="box"><h3>:i-monitor: Um computador, várias portas</h3><div class="row">${Object.keys(A).map(x => btn('k', ':i-door-open: ' + x, { v: x, c: k === x ? 'on' : '' })).join('')}</div><p>${k ? A[k] : 'Clique em uma porta para bater.'}</p></div>
          <h3>Agora, a porta do container</h3><div class="row">${sel('h', h, ['3000', '5000', '8080'], 'Porta do computador')}<b>→</b>${sel('c', c, ['80', '3000', '8080'], 'Porta do container')}${btn('t', ':i-globe: Abrir localhost:8080', { c: 'main' })}</div>
          <pre>docker run -p ${h}:${c} pastelapp:1.0</pre>${track(':i-globe: Navegador', ':i-container: Loja (3000)', st)}${msg(m, st === 'ok' ? 'ok' : st ? 'bad' : '')}`);
        const ch = x => v => { if (x === 'h') h = v; else c = v; st = ''; m = 'Teste de novo.'; draw(); };
        on(el, { k(v) { k = v; draw(); }, h: ch('h'), c: ch('c'), t() {
          if (h !== '8080') { st = 'no'; m = `O navegador bateu na porta 8080, mas você abriu a ${h}. Ninguém atendeu.`; }
          else if (c !== '3000') { st = 'no'; m = `O pedido entrou no container pela porta ${c}, mas o app atende na 3000.`; }
          else { st = 'ok'; m = ':i-store: Loja aberta!'; done(); }
          draw();
        } });
        draw();
      },
      after: 'A regra é sempre <code>-p computador:container</code>. Quem está <b>fora</b> vem primeiro.',
    },
    {
      t: 'Onde os dados ficam guardados',
      c: [
        [':i-recycle:', 'Por que alguém apagaria um container?', 'Para atualizar. Em vez de consertar um container por dentro, você liga um novo com a versão nova e joga o antigo fora.'],
        [':i-database:', 'O que é um banco de dados?', 'O programa que guarda as informações do app de forma organizada: pedidos, clientes, preços. É o que você menos quer perder.'],
      ],
      pq: 'O que o container grava fica em uma camada que pertence só a ele. Apagou o container, ela vai junto. O volume fica fora do container, e o container novo é ligado ao mesmo volume.',
      fig: [':i-container: Container antigo', '→', ':i-save: Volume', '←', ':i-container: Container novo'],
      ia: ['por que os dados somem quando um container é apagado e como os volumes do Docker resolvem isso', 'um container sendo apagado e trocado por outro, primeiro sem volume e depois com volume'],
      txt: `<p>Container é descartável: apagar e criar outro é normal. Só que tudo que foi gravado <b>dentro</b> dele vai junto para o lixo. Para guardar de verdade, usamos um [[volume]].</p>`,
      m: 'Anote alguns pedidos e depois troque os containers por novos.',
      w(el, done) {
        let a = 0, b = 0, g = 1, m = 'As duas lojas estão sem pedidos.';
        const draw = () => paint(el, `<div class="row">${btn('p', ':i-notebook-pen: Anotar um pedido', { c: 'main' })}${btn('x', ':i-recycle: Trocar os containers', { c: 'bad', off: !b })}</div><div class="grid2">
          <div class="box"><h3>Sem volume</h3><div class="pods">${pod(`:i-container: ${a} pedido(s) dentro`, '', 'a' + g)}</div></div>
          <div class="box"><h3>Com volume</h3><div class="pods">${pod(':i-container: loja', '', 'b' + g)}<span class="pod ds" data-k="vol">:i-save: ${b} pedido(s) no volume</span></div></div></div>${msg(m)}`);
        on(el, { p() { a++; b++; m = 'Pedido anotado nas duas lojas.'; draw(); }, x() { g++; m = `Containers novos. Pedidos que sobraram sem volume: 0. Com volume: ${b}.`; a = 0; draw(); done(); } });
        draw();
      },
      after: 'Guarde esta ideia. No Kubernetes o problema é o mesmo, e a solução se chama PVC. Você vai ver mais para frente.',
    },
    {
      t: 'Levando a imagem até o servidor',
      c: [
        [':i-cloud:', 'Por que não copiar direto para o servidor?', 'Com um servidor, até daria. Com vinte, você copiaria vinte vezes e se perderia nas versões. No registry, a imagem fica em um lugar só, e cada servidor baixa dali.'],
        [':i-tag:', 'Como sei qual é a versão?', 'Pelo texto depois dos dois pontos, como em <code>pastelapp:1.0</code>. Ele se chama <b>tag</b>, que quer dizer etiqueta.'],
      ],
      pq: 'O servidor não enxerga os arquivos do notebook da Bia: são computadores diferentes. Os dois alcançam o registry. Por isso a imagem precisa subir (push) antes de ser baixada (pull).',
      fig: [':i-laptop: Notebook', '→', ':i-cloud: Registry', '→', ':i-server: Servidor'],
      ia: ['o que é um registry de imagens e o que fazem docker push e docker pull', 'o caminho de uma imagem do notebook até três servidores, passando pelo registry'],
      txt: `<p>A imagem está no notebook da Bia. Para chegar ao servidor, ela passa por um [[registry]], que é um depósito de imagens na internet.</p>`,
      m: 'Leve a imagem até o servidor e ligue a loja.',
      w(el, done) {
        let n = 0, m = 'A imagem só existe no notebook.', c = '';
        const C = [['push', ':i-upload: docker push', 'Imagem enviada para o registry.'], ['pull', ':i-download: docker pull', 'O servidor baixou a imagem.'], ['run', ':i-play: docker run', ':i-store: Loja no ar no servidor!']];
        const E = { pull: 'O registry está vazio. Alguém precisa enviar a imagem primeiro.', run: 'O servidor ainda não tem essa imagem.' };
        const img = pod(':i-package: pastelapp', 'ds', 'i');
        const draw = () => paint(el, `<div class="row">${C.map((x, i) => btn('c', x[1], { v: i, off: i < n })).join('')}</div><div class="grid3">
          <div class="box"><h3>:i-laptop: Notebook da Bia</h3><div class="pods">${img}</div></div><div class="box"><h3>:i-cloud: Registry</h3><div class="pods">${n > 0 ? img : ''}</div></div><div class="box ${n > 2 ? 'ok' : ''}"><h3>:i-server: Servidor</h3><div class="pods">${n > 1 ? img : ''}${n > 2 ? pod(':i-container: loja') : ''}</div></div></div>${msg(m, c)}`);
        on(el, { c(v) { if (+v === n) { m = C[n][2]; c = 'ok'; n++; } else { m = E[C[v][0]]; c = 'bad'; } draw(); if (n === 3) done(); } });
        draw();
      },
      after: '<b>push</b> envia, <b>pull</b> baixa. O registry mais conhecido é o Docker Hub. Na prática, o <code>docker run</code> faz o pull sozinho quando falta a imagem.',
    },
    {
      t: 'Sua vez no terminal',
      c: [
        [':i-keyboard:', 'Por que digitar em vez de clicar?', 'Muitos servidores nem têm janelas para clicar. E um comando pode ser salvo e repetido igualzinho amanhã.'],
        [':i-case-sensitive:', 'O que são -d, -p e --name?', 'São opções do comando. <code>-d</code> roda em segundo plano, sem prender o terminal. <code>-p</code> liga as portas. <code>--name</code> dá um nome.'],
        [':i-notebook-text:', 'Para que ler o log?', 'É o diário do programa. Quando algo quebra, costuma ser o primeiro lugar para olhar.'],
      ],
      pq: 'Um container parado não some: ele fica guardado, e só aparece com <code>docker ps -a</code> (o <b>a</b> vem de <i>all</i>, "todos"). Parar e apagar são coisas separadas para você poder ler os logs ou religar o container depois.',
      ia: ['os comandos docker build, images, run, ps, logs, stop e rm, e o que significa cada parte de docker run -d -p 8080:3000 --name loja pastelapp:1.0', 'o ciclo de vida de um container, com o comando que leva de uma fase para a outra'],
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
      ia: ['uma revisão de Docker: imagem, container, Dockerfile, portas, volumes e registry', 'um mapa mental que ligue essas seis ideias, com uma frase curta em cada ligação'],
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
