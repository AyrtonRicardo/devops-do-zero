const COMPS = {
  api: [':i-concierge-bell:', 'API Server', 'O balcão de atendimento. Todo pedido passa por ele.', 'Recebe os comandos do kubectl e das outras peças, confere se são permitidos e válidos. É a única peça que conversa com o etcd.'],
  etcd: [':i-notebook:', 'etcd', 'O caderno oficial da empresa.', 'Banco de dados que guarda o estado do cluster: o que você pediu e o que existe. Perder o etcd sem backup é perder a memória do cluster.'],
  sched: [':i-map:', 'Scheduler', 'Quem decide em qual cozinha cada pedido será feito.', 'Escolhe o node de cada Pod novo, olhando espaço livre e regras. Ele só escolhe; não liga o Pod.'],
  cm: [':i-scan-eye:', 'Controller Manager', 'O supervisor que confere tudo, o tempo todo.', 'Compara o que foi pedido com o que existe e age na diferença. Faltou um Pod? Ele pede a criação de outro.'],
  kubelet: [':i-chef-hat:', 'kubelet', 'A chefe de cada cozinha.', 'Roda em cada node. Recebe os Pods destinados àquela máquina, manda ligar os containers e avisa o API Server como eles estão.'],
  proxy: [':i-signpost:', 'kube-proxy', 'A placa que aponta o caminho até o prato.', 'Roda em cada node e mantém as regras de rede que levam o tráfego de um Service até os Pods certos.'],
  run: [':i-flame:', 'Container runtime', 'O fogão.', 'O programa que de fato liga os containers, como o containerd. O kubelet dá a ordem; ele executa.'],
};
function clusterMap({ seen = new Set(), hot = '', off = new Set(), pods = '' } = {}) {
  const c = k => `<button class="comp ${seen.has(k) ? 'seen' : ''} ${hot === k ? 'hot' : ''} ${off.has(k) ? 'off' : ''}" data-a="comp" data-v="${k}">${COMPS[k][0]} ${COMPS[k][1]}</button>`;
  return `<div class="cluster"><div class="box"><h3>:i-building-2: Control plane (gerência)</h3>${['api', 'etcd', 'sched', 'cm'].map(c).join('')}</div><div class="box"><h3>:i-cooking-pot: Worker node (cozinha)</h3>${['kubelet', 'run', 'proxy'].map(c).join('')}<div class="pods">${pods}</div></div></div>`;
}

mod({
  id: 'arquitetura', ico: ':i-building-2:', t: 'Arquitetura do Kubernetes', d: 'Control plane, worker nodes e quem faz o quê',
  steps: [
    {
      t: 'Conheça a equipe',
      c: [
        [':i-building-2:', 'Por que separar quem decide de quem trabalha?', 'Se uma cozinha pegar fogo, a gerência continua de pé e passa o serviço para as outras. E um app pesado não atrapalha quem toma as decisões.'],
        [':i-puzzle:', 'Por que tantas peças?', 'Cada uma faz um tipo de trabalho. Quando algo dá errado, o sintoma ajuda a achar a peça certa.'],
      ],
      pq: 'Um cluster precisa responder a quatro perguntas. Quem recebe os pedidos? O API Server. Onde eles ficam anotados? No etcd. Quem percebe o que falta? O Controller Manager. Em qual máquina rodar? O Scheduler decide. Depois, alguém precisa executar em cada máquina: kubelet, runtime e kube-proxy.',
      ia: ['a arquitetura do Kubernetes: API Server, etcd, Scheduler, Controller Manager, kubelet, kube-proxy e container runtime', 'o control plane e dois worker nodes, com cada peça no lugar certo e uma frase dizendo o que ela faz'],
      txt: `<p>Um cluster tem dois tipos de máquina. O [[control plane]] decide. Os [[worker node|worker nodes]] trabalham: é neles que o seu app roda.</p>`,
      m: 'Clique nas 7 peças para conhecer cada uma.',
      w(el, done) {
        const seen = new Set(); let cur = '';
        const draw = () => paint(el, clusterMap({ seen, hot: cur, pods: pod(':i-container: loja') }) + msg(cur ? `<b>${COMPS[cur][0]} ${COMPS[cur][1]}.</b> ${COMPS[cur][2]}<br>${COMPS[cur][3]}` : 'Clique em uma peça.'));
        on(el, { comp(v) { cur = v; seen.add(v); draw(); if (seen.size === 7) done(); } });
        draw();
      },
      after: 'O control plane são quatro peças: API Server, etcd, Scheduler e Controller Manager. Em cada node ficam o kubelet, o runtime e, na maioria dos clusters, o kube-proxy.',
    },
    {
      t: 'A viagem de um pedido',
      c: [
        [':i-mailbox:', 'O que o apply envia?', 'O conteúdo do seu YAML, pela rede, até o API Server. O kubectl é só o mensageiro.'],
        [':i-hourglass:', 'O que são Pending e Running?', 'São fases do Pod. <b>Pending</b>: foi anotado, mas ainda não está rodando. <b>Running</b>: está rodando.'],
      ],
      pq: 'As peças não dão ordens umas às outras. Cada uma observa o API Server e age quando aparece algo do interesse dela. Assim, se o Scheduler cair por um minuto, o pedido não se perde: ao voltar, ele vê os Pods sem máquina e continua.',
      ia: ['tudo que acontece no Kubernetes entre digitar kubectl apply e o Pod ficar Running', 'uma linha do tempo numerada com kubectl, API Server, etcd, Controller Manager, Scheduler, kubelet e runtime'],
      txt: `<p>Você digita <code>kubectl apply -f deployment.yaml</code>. O que acontece até o Pod ligar?</p>`,
      m: 'Acompanhe o pedido até o fim.',
      w(el, done) {
        const F = [
          ['api', 'O pedido chega ao <b>API Server</b>, que confere quem é você e se o YAML está certo.'],
          ['etcd', 'O API Server anota no <b>etcd</b>: "querem 1 cópia da loja".'],
          ['cm', 'O <b>Controller Manager</b> percebe: pediram 1, existem 0. Pede ao API Server para criar um Pod.'],
          ['sched', 'O <b>Scheduler</b> vê um Pod sem casa e escolhe um node para ele. Até aqui, o Pod está <code>Pending</code> (esperando).'],
          ['kubelet', 'O <b>kubelet</b> daquele node vê que o Pod é dele.'],
          ['run', 'O <b>container runtime</b> baixa a imagem e liga o container.'],
          ['api', 'O kubelet avisa o <b>API Server</b>: está <code>Running</code> (rodando). O etcd guarda a novidade.'],
        ];
        let n = -1;
        const draw = () => paint(el, `<div class="row">${btn('n', n < 0 ? ':i-play: Enviar o pedido' : 'Próximo passo', { c: 'main', off: n >= 6 })}${btn('z', 'Ver de novo', { off: n < 0 })}<span class="small">${n + 1} de 7</span></div><div>${clusterMap({ hot: F[n]?.[0], pods: n < 2 ? '' : n < 5 ? pod(':i-hourglass: loja Pending', 'wait', 'w') : pod(':i-container: loja Running', '', 'r') })}</div>${msg(n < 0 ? 'O cluster está esperando.' : F[n][1], n === 6 ? 'ok' : '')}`);
        on(el, { n() { n++; draw(); if (n === 6) done(); }, z() { n = -1; draw(); }, comp() {} });
        draw();
      },
      after: 'Esta é uma das perguntas mais comuns em entrevista. Repare que as peças <b>não falam entre si</b>: todas passam pelo API Server.',
    },
    {
      t: 'Laboratório do caos',
      c: [
        [':i-flask-conical:', 'Por que quebrar de propósito?', 'No trabalho, você vê o sintoma antes da causa. Aqui você treina ligar um ao outro, sem prejuízo.'],
      ],
      pq: 'O site ficou no ar porque o cliente fala com os Pods, e não com o API Server. O Pod novo parou porque, sem o Scheduler, ninguém anota em qual máquina ele deve rodar, e nenhum kubelet o assume. E o container travado não voltou porque quem vigia os containers de cada máquina é o kubelet.',
      ia: ['o que para de funcionar no Kubernetes quando cai cada peça: API Server, etcd, Scheduler, Controller Manager, kubelet e kube-proxy', 'uma tabela com a peça que caiu, o que continua funcionando, o que para e por quê, e um diagrama do caso do Scheduler'],
      txt: `<p>O melhor jeito de entender uma peça é desligá-la. Clique em uma peça para desligar ou religar, e depois teste uma ação.</p>`,
      m: 'Faça as 3 descobertas.',
      w(el, done) {
        const off = new Set(), D = { site: 'O site continua no ar mesmo sem o API Server', pend: 'Um Pod novo fica esperando por falta do Scheduler', crash: 'Um container trava e ninguém religa' }, got = new Set();
        let m = 'Tudo ligado. Desligue alguma peça.', c = '', pods = pod(':i-container: loja');
        const draw = () => paint(el, `<ul class="todo">${Object.entries(D).map(([k, t]) => `<li class="${got.has(k) ? 'done' : ''}">${got.has(k) ? ':i-check:' : ':i-search:'} ${t}</li>`).join('')}</ul>${clusterMap({ off, pods })}
          <div class="row">${btn('site', ':i-globe: Cliente abre o site')}${btn('novo', ':i-plus: Criar um Pod novo')}${btn('crash', ':i-bomb: Travar um container')}</div>${msg(m, c)}`);
        const say = (t, k) => { m = t; c = k; };
        on(el, {
          comp(v) { off.has(v) ? off.delete(v) : off.add(v); pods = pod(':i-container: loja'); say(`${COMPS[v][1]}: ${off.has(v) ? 'desligado' : 'ligado'}. Agora teste uma ação.`, ''); draw(); },
          site() {
            pods = pod(':i-container: loja');
            if (off.has('api')) got.add('site');
            say(':i-check: O site abriu. ' + (off.has('proxy') ? 'As regras de rede já criadas continuam valendo, mas não serão atualizadas quando os Pods mudarem.' : off.size ? 'Os Pods que já estão rodando não dependem dessa peça para atender.' : 'Tudo normal.'), 'ok');
            draw(); fin();
          },
          novo() {
            const w = pod(':i-container: loja') + pod(':i-hourglass: novo Pending', 'wait', 'w'), only = pod(':i-container: loja');
            if (off.has('api')) { pods = only; say(':i-x: O kubectl nem conectou: o balcão está fechado.', 'bad'); }
            else if (off.has('etcd')) { pods = only; say(':i-x: O API Server recebeu, mas não tem onde anotar.', 'bad'); }
            else if (off.has('cm')) { pods = only; say(':i-x: O pedido foi anotado, mas ninguém percebeu que falta um Pod.', 'bad'); }
            else if (off.has('sched')) { pods = w; got.add('pend'); say(':i-hourglass: O Pod foi criado, mas está Pending: ninguém escolheu um node para ele.', 'bad'); }
            else if (off.has('kubelet')) { pods = w; say(':i-hourglass: O Pod está Pending: não há kubelet para mandar ligar.', 'bad'); }
            else if (off.has('run')) { pods = w; say(':i-hourglass: O kubelet deu a ordem, mas o fogão está apagado.', 'bad'); }
            else { pods = only + pod(':i-container: novo'); say(':i-check: Pod novo rodando.' + (off.has('proxy') ? ' Só que, sem o kube-proxy, o Service ainda não sabe mandar clientes para ele.' : ''), 'ok'); }
            draw(); fin();
          },
          crash() {
            if (off.has('kubelet') || off.has('run')) { pods = pod(':i-bomb: loja', 'dead'); got.add('crash'); say(':i-x: O container continua caído. Quem religa é o kubelet, usando o runtime.', 'bad'); }
            else { pods = pod(':i-container: loja', '', 'l2'); say(':i-check: O kubelet religou o container.' + (off.has('api') ? ' E fez isso sem precisar do API Server.' : ''), 'ok'); }
            draw(); fin();
          },
        });
        const fin = () => { if (got.size === 3) done(); };
        draw();
      },
      after: 'Se o control plane cai, <b>o que já roda continua rodando</b>. O que para são as mudanças: criar, mover e substituir Pods.',
    },
    {
      t: 'Quem faz o quê?',
      ia: ['a função de cada peça do Kubernetes e como não confundir Scheduler, Controller Manager e kubelet', 'uma pastelaria em que cada funcionário representa uma peça do Kubernetes'],
      txt: '', m: 'Ligue cada tarefa à peça responsável.',
      w: match([
        ['Guarda o estado do cluster', 'etcd', 'é o caderno oficial.'],
        ['Escolhe o node de um Pod novo', 'Scheduler', 'escolhe, mas não liga.'],
        ['Percebe que faltam Pods e pede mais', 'Controller Manager', 'compara o pedido com a realidade.'],
        ['Recebe os comandos do kubectl', 'API Server', 'todo mundo passa por ele.'],
        ['Cuida dos Pods dentro de um node', 'kubelet', 'existe um em cada node.'],
        ['Mantém as regras que levam o Service até os Pods', 'kube-proxy', 'também fica em cada node.'],
      ], ['API Server', 'etcd', 'Scheduler', 'Controller Manager', 'kubelet', 'kube-proxy']),
      after: 'Se você consegue explicar essas seis peças com suas palavras, já responde bem a boa parte das perguntas de arquitetura.',
    },
    {
      t: 'O que ficou?',
      ia: ['uma revisão da arquitetura do Kubernetes, com control plane, worker nodes e etcd', 'o cluster completo, com setas mostrando que as peças conversam por meio do API Server'],
      txt: '', m: 'Acerte as 3 perguntas.',
      w: quiz([
        { q: 'O API Server caiu. O que acontece com o site, que já estava no ar?', o: ['Continua atendendo', 'Cai na mesma hora', 'Volta para a versão anterior'], h: 'Você testou isso no laboratório do caos.', e: 'Só não dá para fazer mudanças no cluster até ele voltar.' },
        { q: 'Qual peça conversa diretamente com o etcd?', o: ['API Server', 'kubelet', 'Scheduler'], h: 'Só uma peça tem acesso ao caderno.', e: 'As outras leem e escrevem por meio do API Server.' },
        { q: 'De qual peça você precisa ter backup para recuperar o estado do cluster?', o: ['etcd', 'kube-proxy', 'Scheduler'], h: 'Onde ficam as anotações?', e: 'As outras peças podem ser recriadas; os dados do etcd, não.' },
      ]),
      after: 'Módulo concluído. Próxima parada: como os Pods conversam.',
    },
  ],
});
