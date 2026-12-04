const mini = (a, b) => `<div class="pods" style="margin:8px 0">${'x'.repeat(a).split('').map(() => pod('v1')).join('')}${'x'.repeat(b).split('').map(() => pod('v2', 'v2')).join('')}</div>`;
// m = módulo; o[0] = resposta certa; map = responder clicando no mapa do cluster; v = figura
const PROVA = [
  { m: 'docker', q: 'O entrevistador pergunta: "O que é um container?"', o: ['Um processo isolado que roda com tudo que o programa precisa', 'Um servidor físico dedicado a um programa', 'Um arquivo compactado com o código-fonte'], e: 'Ele usa o núcleo do sistema da máquina e leva suas próprias dependências.' },
  { m: 'docker', q: 'O que este comando faz? <code>docker run -d -p 8080:3000 loja:1.0</code>', o: ['Liga um container em segundo plano, acessível pela porta 8080 do computador', 'Cria a imagem loja na porta 3000', 'Liga 8080 containers da imagem loja'], e: '-d é segundo plano; -p é computador:container.' },
  { m: 'docker', q: 'Por que copiar o package.json e instalar as dependências antes de copiar o código?', o: ['Para reaproveitar a camada de instalação quando só o código muda', 'Porque o Docker exige ordem alfabética', 'Para esconder o código'], e: 'É o cache de camadas.' },
  { m: 'k8s', q: 'Qual é a menor unidade que você cria no Kubernetes?', o: ['Pod', 'Node', 'Cluster'], e: 'O Pod embrulha um ou mais containers.' },
  { m: 'k8s', q: 'Os Pods da API são trocados várias vezes ao dia. Como o site deve chamar a API?', o: ['Pelo nome do Service', 'Pelo IP do Pod mais antigo', 'Pelo nome do node'], e: 'O Service é o endereço fixo.' },
  { m: 'arquitetura', map: 1, a: 'sched', q: 'Um Pod foi criado, mas está Pending, e há espaço de sobra nos nodes. Clique na peça do control plane que deveria ter escolhido um node.', e: 'Escolher o node é trabalho do Scheduler.' },
  { m: 'arquitetura', map: 1, a: 'etcd', q: 'Clique na peça que guarda o estado do cluster.', e: 'É o etcd. Por isso o backup dele é tão importante.' },
  { m: 'arquitetura', map: 1, a: 'kubelet', q: 'Um container travou. Clique na peça que percebe e manda religar dentro do node.', e: 'O kubelet cuida dos Pods da sua máquina.' },
  { m: 'arquitetura', q: 'Qual é a diferença entre control plane e worker node?', o: ['O control plane decide; os workers rodam os aplicativos', 'O control plane guarda imagens; os workers guardam dados', 'São nomes diferentes para a mesma máquina'], e: 'Gerência e cozinhas.' },
  { m: 'rede', q: 'Um Pod no namespace <code>web</code> precisa do Service <code>banco</code>, no namespace <code>dados</code>. Que nome funciona?', o: ['banco.dados.svc.cluster.local', 'banco', 'dados.banco.svc'], e: 'O formato é service.namespace.svc.cluster.local.' },
  { m: 'rede', v: () => `<pre>podSelector:
  matchLabels: { app: banco }
ingress:
  - from:
      - podSelector:
          matchLabels: { app: api }</pre>`, q: 'Com esta Network Policy ativa, um Pod com a label <code>app: site</code>, no mesmo namespace, consegue acessar o banco?', o: ['Não, só Pods com app: api entram', 'Sim, porque está no mesmo namespace', 'Sim, porque a política só vale para a saída'], e: 'Ao proteger o banco, tudo que não foi permitido fica de fora.' },
  { m: 'rede', q: 'Em um cluster novo, os nodes estão NotReady e os Pods não recebem IP. O que provavelmente falta?', o: ['Um plugin de rede (CNI)', 'Um DaemonSet de logs', 'Uma StorageClass'], e: 'Calico, Cilium e Flannel são exemplos.' },
  { m: 'storage', q: 'O cluster tem 7 nodes. Quantos Pods um DaemonSet cria, sem nenhuma restrição?', o: ['7', '1', '3'], e: 'Um por node.' },
  { m: 'storage', q: 'Como se relacionam StorageClass, PVC e PV?', o: ['O PVC pede um disco do tipo da StorageClass, e o PV é o disco entregue', 'O PV pede um disco, e o PVC é o disco entregue', 'A StorageClass guarda os dados do PVC e do PV'], e: 'Cardápio, pedido e prato.' },
  { m: 'autoscaling', q: 'Há 5 Pods com 80% de CPU e o alvo é 50%. Para quantos Pods o HPA vai?', o: ['8', '6', '10'], e: '5 × (80 ÷ 50) = 8.' },
  { m: 'autoscaling', q: 'Qual autoscaler muda a CPU e a memória reservadas para cada Pod?', o: ['VPA', 'HPA', 'Cluster Autoscaler'], e: 'O V é de vertical: muda o tamanho.' },
  { m: 'autoscaling', q: 'Há Pods Pending com o aviso "Insufficient cpu" em todos os nodes. O que ajuda?', o: ['Cluster Autoscaler, para adicionar nodes', 'HPA, para criar mais Pods', 'CoreDNS, para achar outro node'], e: 'Mais Pods só aumentariam a fila.' },
  { m: 'deploy', v: () => mini(9, 1) + '<p class="small">A v2 fica assim por uma hora, enquanto o time observa os erros.</p>', q: 'Que estratégia de deploy aparece nesta figura?', o: ['Canary', 'Blue-green', 'Recriar tudo'], e: 'Uma pequena parte dos clientes testa primeiro.' },
  { m: 'deploy', v: () => mini(4, 4) + '<p class="small">Todos os clientes estão na v1. Em um instante, todos passarão para a v2.</p>', q: 'Qual estratégia de deploy esta figura mostra?', o: ['Blue-green', 'Canary', 'Rolling update'], e: 'Dois ambientes completos e uma virada de chave.' },
  { m: 'deploy', q: 'Os Pods novos estão em ImagePullBackOff depois de um deploy. Qual é o primeiro passo mais seguro?', o: ['Voltar com kubectl rollout undo e conferir o nome da imagem', 'Apagar o cluster e criar de novo', 'Aumentar o número de réplicas'], e: 'A imagem não pôde ser baixada: nome, versão ou permissão.' },
];

const FICHAS = [
  ['O que acontece quando você roda kubectl apply?', 'O API Server valida o pedido e salva no etcd. O Controller Manager percebe que faltam Pods e pede a criação. O Scheduler escolhe um node para cada um. O kubelet desse node manda o runtime ligar o container.'],
  ['Qual é a diferença entre Deployment e DaemonSet?', 'No Deployment eu digo quantas réplicas quero. No DaemonSet, cada node recebe um Pod. Uso DaemonSet para coletar logs ou monitorar máquinas.'],
  ['Como dois Pods se encontram dentro do cluster?', 'Pelo nome do Service. O CoreDNS transforma o nome em IP, e as regras mantidas pelo kube-proxy levam até um dos Pods.'],
  ['Para que serve uma Network Policy?', 'Para limitar quem fala com um Pod. Sem ela, tudo é liberado. Ela só funciona se o plugin de rede der suporte, como Calico ou Cilium.'],
  ['Explique HPA, VPA e Cluster Autoscaler.', 'O HPA muda a quantidade de Pods. O VPA muda o tamanho de cada Pod. O Cluster Autoscaler muda a quantidade de nodes.'],
  ['Compare rolling update, blue-green e canary.', 'O rolling troca aos poucos e é o padrão. O blue-green mantém dois ambientes e vira a chave; volta rápido, mas custa mais. O canary libera para poucos clientes primeiro e depende de bom monitoramento.'],
  ['Um Pod está Pending. O que você olha?', 'Rodo kubectl describe pod e leio os eventos. Os motivos comuns são falta de CPU ou memória nos nodes e PVC que não foi atendido.'],
  ['O que acontece se o control plane cair?', 'O que já está rodando continua atendendo. Mas não dá para criar, mover ou substituir Pods até ele voltar.'],
  ['Você ainda não trabalhou na área. Por que devemos contratar você?', 'Esta é pessoal. Conte algo que você montou, um erro que encontrou e como resolveu. Diga o que está estudando agora. Nunca invente experiência.'],
];

function prova(el) {
  const qs = shuffle(PROVA).map(q => ({ ...q, opts: q.map ? null : shuffle(q.o) })), ans = []; let i = 0;
  const right = (q, a) => q.map ? a === q.a : a === q.o[0];
  const show = () => {
    const q = qs[i];
    paint(el, `<h1>Prova final</h1><p class="small">Pergunta ${i + 1} de ${qs.length}. O resultado aparece no fim.</p>${meter(i / qs.length * 100)}
      <div class="stage"><div class="q"><b>${q.q}</b>${q.v ? q.v() : ''}${q.map ? clusterMap({ hot: ans[i] }) : q.opts.map((t, j) => `<button class="opt ${ans[i] === t ? 'sel' : ''}" data-a="o" data-v="${j}">${t}</button>`).join('')}</div></div>
      <div class="nav">${btn('back', '← Voltar', { off: !i })}${btn('next', i === qs.length - 1 ? 'Ver meu resultado' : 'Próxima →', { c: 'main', off: !ans[i] })}</div>`);
  };
  const end = () => {
    const hits = qs.filter((q, j) => right(q, ans[j])).length, pct = Math.round(hits / qs.length * 100);
    S.best = Math.max(S.best ?? 0, pct); save();
    const rows = MODS.map(m => { const k = qs.map((q, j) => [q, ans[j]]).filter(([q]) => q.m === m.id); return { m, n: k.length, ok: k.filter(([q, a]) => right(q, a)).length }; });
    const weak = rows.filter(r => r.ok / r.n < .7);
    el.innerHTML = `<h1>${pct >= 80 ? '🏆 Aprovado!' : pct >= 60 ? '💪 Quase lá' : '📚 Vale revisar'}</h1><p class="lead">Você acertou <b>${hits} de ${qs.length}</b> (${pct}%). ${pct >= 80 ? 'Você tem uma boa base para entrevistas de nível júnior.' : 'Para ser aprovado, chegue a 80%. Pode refazer quantas vezes quiser.'}</p>
      <div class="stage"><h2 style="font-size:1.2rem">Por assunto</h2>${rows.map(r => `<p style="margin:12px 0 0"><b>${r.m.ico} ${r.m.t}</b>: ${r.ok} de ${r.n}</p>${meter(r.ok / r.n * 100, r.ok / r.n < .7)}`).join('')}</div>
      ${weak.length ? `<h2 style="font-size:1.2rem">Revise estes assuntos</h2><div class="row" style="margin:12px 0 20px">${weak.map(r => `<a class="btn" href="#/${r.m.id}/0" style="text-decoration:none">${r.m.ico} ${r.m.t}</a>`).join('')}</div>` : ''}
      <h2 style="font-size:1.2rem">Correção</h2>${qs.map((q, j) => { const ok = right(q, ans[j]), nm = x => q.map ? COMPS[x][1] : x; return `<details><summary>${ok ? '✅' : '❌'} ${q.q}</summary>${q.v ? q.v() : ''}${ok ? '' : `<p>Sua resposta: ${nm(ans[j])}</p>`}<p>Resposta certa: <b>${nm(q.map ? q.a : q.o[0])}</b></p><p>${q.e}</p></details>`; }).join('')}
      <div class="nav"><a class="btn" href="#/" style="text-decoration:none">← Início</a>${btn('again', 'Fazer de novo', { c: 'main' })}</div>`;
    scrollTo(0, 0);
  };
  on(el, { o(v) { ans[i] = qs[i].opts[v]; show(); }, comp(v) { ans[i] = v; show(); }, back() { i--; show(); }, next() { if (i === qs.length - 1) end(); else { i++; show(); scrollTo(0, 0); } }, again: () => render() });
  show();
}
