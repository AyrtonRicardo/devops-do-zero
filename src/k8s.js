mod({
  id: 'k8s', ico: ':i-ship-wheel:', t: 'Por que Kubernetes?', d: 'Pods, Deployments, Services e o primeiro YAML',
  steps: [
    {
      t: 'O plantão da madrugada',
      c: [
        [':i-bomb:', 'Por que um container cai?', 'Um erro no código, falta de memória ou um problema na máquina. Em sistemas grandes, é normal algo falhar. O importante é se recuperar rápido.'],
        [':i-ship-wheel:', 'O Docker não bastava?', 'O Docker cuida bem de <b>uma</b> máquina. O Kubernetes cuida de containers espalhados por <b>várias</b> e decide o que fazer quando algo falha.'],
      ],
      pq: 'O Kubernetes repete o mesmo ciclo sem parar: olha o que existe, compara com o que foi pedido e corrige. Você não manda "religue o container 3". Você diz "quero 5 no ar", e ele descobre o que falta fazer.',
      fig: [':i-eye: Olhar', '→', ':i-scale: Comparar', '→', ':i-wrench: Corrigir', '→', ':i-repeat: Repetir'],
      ia: ['por que o Kubernetes existe, se já temos o Docker, e o que é "estado desejado"', 'o ciclo de olhar, comparar e corrigir do Kubernetes quando um container cai'],
      txt: `<p>A PastelApp cresceu e agora tem 5 containers. Às vezes um deles trava. Hoje o plantão é seu: quando um cair, clique nele para religar.</p>`,
      m: 'Faça o plantão por 12 segundos. Depois, entregue o trabalho ao Kubernetes.',
      w(el, done) {
        let up = Array(5).fill(true), t = 0, k8s = false, live = false, lost = 0, played = false, m = 'Pronto para começar?';
        const draw = () => paint(el, `<div class="row">${btn('go', ':i-moon: Começar meu plantão', { c: played ? '' : 'main', off: live })}${btn('k', ':i-ship-wheel: Deixar com o Kubernetes', { c: played ? 'main' : '', off: live || !played })}</div>
          <div class="pods">${up.map((u, i) => `<button class="pod ${u ? '' : 'dead'}" data-a="fix" data-v="${i}" data-k="p${i}${u}" aria-label="container ${i + 1} ${u ? 'ligado' : 'caído, clique para religar'}">${u ? ':i-container: ligado' : ':i-bomb: caiu'}</button>`).join('')}</div>${live ? meter(t / 24 * 100) : ''}${msg(m)}`);
        const start = k => {
          k8s = k; live = true; t = 0; lost = 0; up = Array(5).fill(true); m = k ? 'O Kubernetes está de olho.' : 'Fique de olho!'; draw();
          const id = setInterval(() => {
            t++; lost += up.filter(u => !u).length;
            if (k8s) up = up.map(() => true);
            if (t % 2 || !k8s) if (Math.random() < .6) up[Math.floor(Math.random() * 5)] = false;
            if (t >= 24) {
              clearInterval(id); live = false; up = Array(5).fill(true);
              m = k ? `Ninguém precisou acordar. Tempo fora do ar, somando tudo: ${(lost / 2).toFixed(1).replace('.', ',')} s.` : `Fim do plantão. Tempo fora do ar, somando tudo: ${(lost / 2).toFixed(1).replace('.', ',')} s. Imagine fazer isso toda noite.`;
              if (k) done(); else played = true;
            }
            draw();
          }, 500);
          timers.push(id);
        };
        on(el, { go: () => start(false), k: () => start(true), fix(v) { if (live && !k8s) { up[v] = true; draw(); } } });
        draw();
      },
      after: 'O [[Kubernetes]] compara o tempo todo <b>o que você pediu</b> com <b>o que existe</b>, e corrige a diferença. Essa é a ideia mais importante do curso.',
    },
    {
      t: 'Pod e Deployment',
      c: [
        [':i-package:', 'Por que um Pod, e não só o container?', 'O Pod é a embalagem que o Kubernetes sabe carregar. Ela dá ao container um endereço na rede e, quando preciso, junta containers que só funcionam lado a lado.'],
        [':i-copy:', 'Por que ter cópias iguais?', 'Se uma cair, as outras seguem atendendo. E várias cópias atendem mais clientes ao mesmo tempo.'],
      ],
      pq: 'Você apagou um Pod, mas o pedido continuava o mesmo: "quero 3". Como só existiam 2, o Kubernetes criou mais um. É por isso que apagar um Pod não desliga o app. Para desligar, mude o pedido para 0 réplicas.',
      ia: ['a diferença entre container, Pod, réplica e Deployment, e por que um Pod apagado é substituído', 'um Deployment com 3 Pods, um deles morrendo e outro nascendo no lugar'],
      txt: `<p>No Kubernetes, o container vai dentro de um [[Pod]]. E você quase nunca cria Pods na mão: cria um [[Deployment]] e diz quantas cópias quer. Cada cópia se chama [[réplica]].</p>`,
      m: 'Clique em um Pod para apagá-lo. Depois, peça 5 réplicas.',
      w(el, done) {
        let want = 3, pods = [rid(), rid(), rid()], killed = false, five = false, m = 'Tudo certo: você pediu 3 e existem 3.';
        const draw = () => paint(el, `<div class="row"><b>Réplicas que eu quero:</b>${btn('n', '−', { v: -1, off: want < 1 })}<span class="num">${want}</span>${btn('n', '+', { v: 1, off: want > 7 })}<span class="small">existem agora: ${pods.length}</span></div>
          <div class="pods">${pods.map(p => `<button class="pod" data-a="x" data-v="${p}" data-k="${p}" aria-label="Apagar Pod loja-${p}">:i-container: loja-${p}</button>`).join('')}</div>${msg(m)}`);
        const fix = () => later(() => {
          if (pods.length === want) return;
          if (pods.length < want) pods.push(rid()); else pods.pop();
          m = pods.length === want ? `Pronto: você pediu ${want} e existem ${pods.length}.` : 'Corrigindo a diferença…';
          if (want === 5 && pods.length === 5) five = true;
          draw(); if (killed && five) done(); fix();
        }, 700);
        on(el, { n(v) { want += +v; m = `Você pediu ${want}, mas existem ${pods.length}.`; draw(); fix(); }, x(v) { pods = pods.filter(p => p !== v); killed = true; m = `loja-${v} morreu. Faltam Pods.`; draw(); fix(); } });
        draw();
      },
      after: 'Repare no nome: o Pod novo é <b>outro Pod</b>, e não o antigo que voltou. Pods são descartáveis.',
    },
    {
      t: 'Service: o endereço que não muda',
      c: [
        [':i-house:', 'O que é um IP?', 'O endereço de uma máquina na rede, como <code>10.0.1.15</code>. É para lá que os dados são enviados, igual ao endereço em um envelope.'],
        [':i-refresh-cw:', 'Por que o IP do Pod muda?', 'Porque o Pod não é consertado, é substituído. O novo é outro Pod e recebe outro endereço.'],
      ],
      pq: 'O Service é um endereço fixo com uma lista atrás: os IPs dos Pods que têm a etiqueta certa. Quando um Pod morre, sai da lista. Quando nasce outro, entra. O cliente só conhece o endereço fixo e não percebe a troca.',
      fig: [':i-user: Cliente', '→', ':i-concierge-bell: Service (fixo)', '→', ':i-container: Pods (mudam)'],
      ia: ['o que é um Service no Kubernetes e por que não devo usar o IP de um Pod', 'um cliente chegando aos Pods por um Service, antes e depois de os Pods serem trocados'],
      txt: `<p>Cada Pod ganha um [[IP]], que é o endereço dele na rede. Quando o Pod é trocado, o IP muda. Quem anotou o antigo fica batendo em porta vazia.</p><p>O [[Service]] resolve: um endereço fixo que encaminha para os Pods que existem agora.</p>`,
      m: 'Troque os Pods e tente fazer pedido dos dois jeitos.',
      w(el, done) {
        const ip = () => '10.0.1.' + (10 + Math.floor(Math.random() * 240)), first = ip();
        let ips = [first, ip(), ip()], st = '', to = '', m = `Você anotou em um papel o IP ${first}.`, a = false, b = false;
        const draw = () => paint(el, `<div class="row">${btn('x', ':i-recycle: Trocar os Pods', { c: 'bad' })}${btn('d', ':i-notebook-pen: Pedir no IP anotado')}${btn('s', ':i-concierge-bell: Pedir pelo Service', { c: 'main' })}</div>
          <div class="pods">${ips.map(i => pod(':i-container: ' + i, '', i)).join('')}</div>${track(':i-user: Cliente', to || '…', st)}${msg(m, st === 'ok' ? 'ok' : st ? 'bad' : '')}`);
        const chk = () => { if (a && b) done(); };
        on(el, {
          x() { ips = []; while (ips.length < 3) { const n = ip(); if (n !== first && !ips.includes(n)) ips.push(n); } st = ''; to = ''; m = 'Pods novos, IPs novos.'; draw(); },
          d() { const ok = ips.includes(first); to = first; st = ok ? 'ok' : 'no'; m = ok ? 'Funcionou, por enquanto. Troque os Pods e tente de novo.' : 'Ninguém mora mais nesse IP.'; a ||= !ok; draw(); chk(); },
          s() { to = pick(ips); st = 'ok'; m = `O Service "loja" encaminhou para ${to}.`; b ||= !ips.includes(first); draw(); chk(); },
        });
        draw();
      },
      after: 'O Service encontra os Pods pela [[label]], uma etiqueta como <code>app: loja</code>. Pod novo com a mesma etiqueta entra na lista sozinho.',
      ana: 'É como o <b>número de telefone da pastelaria</b>: muda quem atende, mas o número é o mesmo.',
    },
    {
      t: 'Seu primeiro YAML',
      c: [
        [':i-file-text:', 'Por que escrever um arquivo?', 'Um arquivo pode ser guardado, revisado por um colega e usado de novo. Se o cluster sumir, você recria o app a partir dele.'],
        [':i-move-horizontal:', 'Por que os espaços importam?', 'No YAML, o recuo mostra o que está dentro do quê, como uma lista com subitens. Um espaço a mais pode mudar o sentido ou dar erro.'],
        [':i-tag:', 'Por que a etiqueta aparece duas vezes?', 'Em <code>template</code>, ela é colada nos Pods. Em <code>selector</code>, ela diz ao Deployment quais Pods são dele.'],
      ],
      pq: 'Cada linha respondeu a uma pergunta: que tipo de coisa (<code>kind</code>), com que nome (<code>name</code>), quantas (<code>replicas</code>) e feita de quê (<code>image</code>). Você não disse em qual máquina rodar nem em que ordem ligar. Isso o Kubernetes resolve.',
      ia: ['como ler, linha por linha, um arquivo YAML de Deployment do Kubernetes com 3 réplicas', 'um YAML de Deployment com uma seta saindo de cada parte e apontando para o que ela cria no cluster'],
      txt: `<p>Para pedir algo ao Kubernetes, você escreve um arquivo [[YAML]]. Ele descreve <b>o resultado</b> que você quer, e o Kubernetes decide como chegar lá.</p>`,
      m: 'Peça 3 cópias da imagem pastelapp:1.0.',
      w: yaml(`apiVersion: apps/v1
kind: {{0}}
metadata:
  name: loja
spec:
  replicas: {{1}}
  selector:
    matchLabels:
      app: loja
  template:
    metadata:
      labels:
        app: {{2}}
    spec:
      containers:
        - name: loja
          image: {{3}}`, [
        { o: ['Pod', 'Deployment', 'Service'], a: 'Deployment', h: 'O <code>kind</code> é o tipo do objeto. Qual deles cuida da quantidade de cópias?' },
        { o: ['1', '3', '10'], a: '3', h: 'Confira <code>replicas</code>: a missão pede 3 cópias.' },
        { o: ['pizza', 'loja', 'banco'], a: 'loja', h: 'O Deployment procura Pods com a etiqueta <code>app: loja</code>, em <code>matchLabels</code>. A etiqueta do Pod precisa ser igual.' },
        { o: ['pastelapp:1.0', 'loja', 'docker'], a: 'pastelapp:1.0', h: 'Em <code>image</code> vai o nome da imagem e a versão.' },
      ], `<div class="pods">${pod(':i-container: loja-1')}${pod(':i-container: loja-2')}${pod(':i-container: loja-3')}</div>` + msg('deployment.apps/loja created', 'ok')),
      after: 'Não precisa decorar. No trabalho, todo mundo copia de um exemplo e ajusta. O que importa é <b>ler e entender</b>.',
    },
    {
      t: 'Conversando com o cluster',
      c: [
        [':i-message-square:', 'Como se lê um comando?', 'Muitos seguem a ordem <b>verbo, coisa, nome</b>. <code>kubectl delete pod loja-x7</code> quer dizer "apague o Pod loja-x7".'],
        [':i-monitor:', 'O que é um node?', 'Uma máquina do cluster. Não confunda com o Node.js, que roda o código da Bia. O nome é parecido, mas um não tem relação com o outro.'],
      ],
      pq: 'O <code>apply</code> não liga containers. Ele entrega o arquivo ao cluster, que anota o pedido e trabalha para cumprir. Por isso o comando termina logo, e no cluster de verdade os Pods ainda levam alguns segundos para ficar prontos.',
      ia: ['os comandos kubectl get, apply, delete e scale, e o que acontece no cluster depois de cada um', 'o kubectl enviando um pedido ao cluster e os Pods aparecendo em duas máquinas'],
      txt: `<p>O [[kubectl]] é o programa que leva seus pedidos ao [[cluster]], que é o conjunto de máquinas do Kubernetes.</p>`,
      m: 'Complete a lista de tarefas.',
      w: term(() => {
        const s = kubeSim(false);
        return { run: s.run, view: s.view, tasks: [
          { t: 'Veja as máquinas do cluster', c: 'kubectl get nodes', ok: c => /^kubectl get nodes?$/.test(c) },
          { t: 'Aplique o arquivo deployment.yaml', c: 'kubectl apply -f deployment.yaml', ok: () => s.dep },
          { t: 'Liste os Pods', c: 'kubectl get pods', ok: c => /^kubectl get (pods?|po)$/.test(c) },
          { t: 'Apague um dos Pods pelo nome', get c() { return s.pods[0] ? `kubectl delete pod ${s.pods[0].n}` : 'kubectl scale deployment loja --replicas=3'; }, ok: (c, r) => / deleted$/.test(r) },
          { t: 'Liste de novo: ainda são 3?', c: 'kubectl get pods', ok: c => /^kubectl get (pods?|po)$/.test(c) },
          { t: 'Aumente para 5 réplicas', c: 'kubectl scale deployment loja --replicas=5', ok: () => s.dep?.n === 5 },
        ] };
      }),
      after: 'Você apagou um Pod e o Deployment colocou outro no lugar. É o plantão automático em ação.',
    },
    {
      t: 'O que ficou?',
      ia: ['uma revisão de Kubernetes básico: Pod, Deployment, réplica, Service, label e YAML', 'um mapa mental que ligue essas seis ideias, com uma frase curta em cada ligação'],
      txt: '', m: 'Acerte as 3 perguntas.',
      w: quiz([
        { q: 'Você pediu 4 réplicas e um Pod morreu. O que acontece?', o: ['O Kubernetes cria um Pod novo para voltar a 4', 'Ficam 3 até alguém perceber', 'O Deployment inteiro é reiniciado'], h: 'Ele compara o que você pediu com o que existe.', e: 'O novo Pod tem outro nome e outro IP.' },
        { q: 'Por que não anotar o IP de um Pod?', o: ['Porque ele muda quando o Pod é trocado', 'Porque é secreto', 'Porque Pods não têm IP'], h: 'Lembre do papel com o IP antigo.', e: 'Por isso usamos um Service.' },
        { q: 'Como um Service sabe para quais Pods encaminhar?', o: ['Pelas labels (etiquetas) dos Pods', 'Pela ordem de criação', 'Pelo nome da imagem'], h: 'Ele procura algo como app: loja.', e: 'O campo do Service que faz isso se chama selector.' },
      ]),
      after: 'Você já sabe usar. No próximo módulo, vamos abrir o capô e ver quem faz cada coisa.',
    },
  ],
});
