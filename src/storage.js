mod({
  id: 'storage', ico: ':i-save:', t: 'DaemonSet e armazenamento', d: 'Um Pod por máquina, StorageClass, PVC e PV',
  steps: [
    {
      t: 'DaemonSet: um em cada máquina',
      c: [
        [':i-clipboard-list:', 'Para que coletar logs?', 'Cada máquina guarda os próprios logs. Juntando tudo em um lugar, você investiga um erro sem entrar em dezenas de máquinas.'],
        [':i-circle-question-mark:', 'Não bastava um Deployment com 5 réplicas?', 'Não. Dois Pods poderiam cair na mesma máquina, e outra ficaria sem nenhum. E uma máquina nova chegaria sem coletor.'],
      ],
      pq: 'O Deployment segue um <b>número</b>. O DaemonSet segue a <b>lista de máquinas</b>: entrou uma, ele cria um Pod nela; saiu uma, o Pod dela sai junto.',
      ia: ['a diferença entre DaemonSet e Deployment e quando usar cada um', 'três nodes com os Pods de um DaemonSet e de um Deployment, e o que muda quando entra um quarto node'],
      txt: `<p>O Seu Nilo, dono da PastelApp, quer um coletor de [[log|logs]] em <b>toda</b> máquina. Com um Deployment, você diz <b>quantos</b>. Com um [[DaemonSet]], você diz <b>em todas</b>.</p>`,
      m: 'Aumente o cluster até 5 máquinas e observe os Pods amarelos.',
      w(el, done) {
        let n = 2;
        const draw = () => paint(el, `<div class="row">${btn('n', '+ Máquina', { v: 1, c: 'main', off: n > 5 })}${btn('n', '− Máquina', { v: -1, off: n < 2 })}<span>${pod(':i-clipboard-list: coletor', 'ds', 'lg1')} DaemonSet</span><span>${pod(':i-container: loja', '', 'lg2')} Deployment com 3 réplicas</span></div>
          <div class="grid3">${Array.from({ length: n }, (_, i) => `<div class="box"><h3>:i-cooking-pot: cozinha-${i + 1}</h3><div class="pods">${pod(':i-clipboard-list: coletor', 'ds', 'd' + i)}${[0, 1, 2].filter(p => p % Math.min(n, 3) === i).map(p => pod(':i-container: loja', '', 'l' + p)).join('')}</div></div>`).join('')}</div>
          ${msg(`${n} máquinas, ${n} coletores. A loja continua com 3 Pods.`)}`);
        on(el, { n(v) { n += +v; draw(); if (n === 5) done(); } });
        draw();
      },
      after: 'Usos típicos: coletar logs, monitorar a máquina e a própria rede. O kube-proxy e os plugins CNI costumam rodar como DaemonSet.',
      ana: 'É o <b>extintor de incêndio</b>: cada cozinha tem o seu. Abriu cozinha nova, instala um extintor.',
    },
    {
      t: 'Pedindo um disco',
      c: [
        [':i-hard-drive:', 'Por que não usar o disco da própria máquina?', 'Porque o Pod novo pode nascer em outra máquina, e os dados ficariam para trás. Um disco separado pode acompanhar o Pod.'],
        [':i-receipt-text:', 'Por que pedir, em vez de criar o disco?', 'Assim, quem faz o app não precisa saber de onde vem o disco. Basta dizer o tamanho e o tipo.'],
      ],
      pq: 'O disco não pertence ao Pod, pertence ao pedido (PVC). Apagou o Pod, o PVC continua lá, e o Pod novo usa o mesmo. Cuidado: apagar o <b>PVC</b> costuma apagar o disco e os dados.',
      fig: [':i-database: Pod', '→', ':i-notebook-pen: PVC', '→', ':i-hard-drive: PV'],
      ia: ['a relação entre StorageClass, PVC e PV no Kubernetes e por que os dados sobrevivem à troca do Pod', 'um Pod ligado a um PVC, o PVC ligado a um PV, e o Pod sendo trocado sem perder os dados'],
      txt: `<p>Lembra do volume do Docker? No Kubernetes, o pedido de disco é um [[PVC]]. Ele aponta para uma [[StorageClass]], que é o <b>tipo</b> de disco. O disco de verdade que chega é o [[PV]].</p>`,
      m: 'Crie um disco, anote um pedido e troque o Pod. O pedido precisa sobreviver.',
      w(el, done) {
        let sc = '', pv = false, data = 0, g = 1, m = 'Escolha um tipo de disco no cardápio.', c = '';
        const draw = () => paint(el, `<div class="row"><b>StorageClass:</b>${[['rapido', ':i-zap: rápido (caro)'], ['economico', ':i-turtle: econômico (barato)']].map(([v, t]) => btn('sc', t, { v, c: sc === v ? 'on' : '', off: pv })).join('')}</div>
          <div class="row">${btn('pvc', ':i-notebook-pen: Criar PVC de 10 GB', { off: pv })}${btn('w', ':i-store: Anotar pedido')}${btn('x', ':i-recycle: Trocar o Pod', { c: 'bad' })}</div>
          <div class="grid3"><div class="box"><h3>Pod</h3><div class="pods">${pod(`:i-database: banco-${g}`)}</div><span class="small">${pv ? 'usa o PVC' : 'grava dentro do container'}</span></div>
          <div class="box ${pv ? 'ok' : 'off'}"><h3>PVC (o pedido)</h3>${pv ? `"10 GB, ${sc}"<br><b>Bound</b> <span class="small">(atendido)</span>` : 'nenhum'}</div>
          <div class="box ${pv ? 'ok' : 'off'}"><h3>PV (o disco)</h3>${pv ? ':i-hard-drive: 10 GB' : 'nenhum'}</div></div><p>Pedidos anotados: <span class="num">${data}</span></p>${msg(m, c)}`);
        const say = (t, k = '') => { m = t; c = k; draw(); };
        on(el, {
          sc(v) { sc = v; say('Agora crie o PVC.'); },
          pvc() { if (!sc) return say('Escolha primeiro o tipo de disco.', 'bad'); pv = true; data = 0; say('A StorageClass criou o disco sozinha, e o banco foi ligado a ele.', 'ok'); },
          w() { data++; say('Pedido anotado.'); },
          x() {
            g++;
            if (!pv) { const l = data; data = 0; return say(l ? 'O Pod foi trocado e os pedidos sumiram. Crie um PVC.' : 'Pod trocado.', l ? 'bad' : ''); }
            if (!data) return say('Pod trocado. Anote um pedido para testar de verdade.');
            say(`Pod novo, e nada se perdeu. Pedidos guardados: ${data}.`, 'ok'); done();
          },
        });
        draw();
      },
      after: '<b>StorageClass</b> é o cardápio, <b>PVC</b> é o pedido, <b>PV</b> é o prato. Você escreve o pedido e o disco é criado automaticamente.',
    },
    {
      t: 'Incidente: o disco não chega',
      c: [
        [':i-cooking-pot:', 'O que é PROVISIONER?', 'O programa que sabe criar o disco de verdade. Neste exemplo, ele cria discos na nuvem da Amazon, a AWS.'],
        [':i-ruler:', 'O que é 10Gi?', 'Um tamanho: pouco mais de 10 GB.'],
      ],
      pq: 'O Kubernetes não escolhe um tipo parecido. Como <code>super-rapido</code> não está na lista, nenhum programa assumiu a criação do disco, e o pedido ficou esperando. Ele espera em vez de desistir porque essa StorageClass ainda poderia ser criada depois.',
      ia: ['por que um PVC fica em Pending no Kubernetes e como investigar, passo a passo', 'uma árvore de decisão para descobrir por que um PVC está Pending'],
      txt: `<p>O PVC do banco está <code>Pending</code> há uma hora. Você lista os tipos de disco do cluster:</p><pre>$ kubectl get storageclass
NAME         PROVISIONER
rapido       ebs.csi.aws.com
economico    ebs.csi.aws.com</pre><p>O arquivo que estava no ar pedia <code>storageClassName: super-rapido</code>.</p>`,
      m: 'Corrija o YAML para o banco receber 10 GB de disco rápido.',
      w: yaml(`apiVersion: v1
kind: {{0}}
metadata:
  name: banco-dados
spec:
  storageClassName: {{1}}
  accessModes:
    - ReadWriteOnce     # usado por um node de cada vez
  resources:
    requests:
      storage: {{2}}`, [
        { o: ['PersistentVolumeClaim', 'StorageClass', 'DaemonSet'], a: 'PersistentVolumeClaim', h: 'Você está fazendo um <b>pedido</b> de disco. Qual é o nome completo do PVC?' },
        { o: ['super-rapido', 'rapido', 'ebs.csi.aws.com'], a: 'rapido', h: 'Continua Pending. Esse nome aparece na coluna NAME da lista?' },
        { o: ['10Gi', '3 réplicas', 'loja'], a: '10Gi', h: 'Em <code>storage</code> vai o tamanho do disco.' },
      ], `<pre>NAME          STATUS   CAPACITY   STORAGECLASS
banco-dados   Bound    10Gi       rapido</pre>` + msg('Bound: o pedido foi atendido.', 'ok')),
      after: 'PVC parado em <code>Pending</code>? Comece conferindo se a StorageClass existe. <code>kubectl describe pvc</code> mostra o motivo.',
    },
    {
      t: 'O que ficou?',
      ia: ['uma revisão de DaemonSet, StorageClass, PVC e PV no Kubernetes', 'um restaurante em que o cardápio é a StorageClass, o pedido é o PVC e o prato é o PV'],
      txt: '', m: 'Acerte as 3 perguntas.',
      w: quiz([
        { q: 'Você precisa de um agente de monitoramento em todos os nodes. O que usar?', o: ['DaemonSet', 'Deployment com muitas réplicas', 'StorageClass'], h: 'Qual é o "extintor"?', e: 'Entrou um node novo, o Pod aparece nele sozinho.' },
        { q: 'Qual é o papel da StorageClass?', o: ['Descrever um tipo de disco e como criá-lo', 'Guardar os dados do banco', 'Escolher o node do Pod'], h: 'É o cardápio, não o prato.', e: 'Quem guarda os dados é o PV.' },
        { q: 'O que o desenvolvedor normalmente escreve para ganhar um disco?', o: ['Um PVC', 'Um PV', 'Um Dockerfile'], h: 'Ele faz um pedido.', e: 'O PV costuma ser criado automaticamente pela StorageClass.' },
      ]),
      after: 'Módulo concluído. Sexta-feira está chegando, e o movimento vai triplicar.',
    },
  ],
});
