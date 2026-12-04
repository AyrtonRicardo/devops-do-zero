mod({
  id: 'rede', ico: ':i-globe:', t: 'Rede', d: 'Plugins de rede, DNS interno e Network Policies',
  steps: [
    {
      t: 'Sem plugin, sem rede',
      c: [
        [':i-send:', 'O que é um pacote?', 'Um pedacinho de dado que viaja pela rede. Abrir uma página envia e recebe muitos deles.'],
        [':i-plug:', 'O que é um plugin?', 'Um complemento que você instala para um programa ganhar uma função. Aqui, a função é a rede.'],
        [':i-circle-question-mark:', 'Por que a rede não vem pronta?', 'Porque cada empresa tem necessidades diferentes. O Kubernetes define as regras, e você escolhe quem faz o trabalho.'],
      ],
      pq: 'Sem plugin, ninguém entrega IP aos Pods, e sem IP não há para onde mandar o pacote. O plugin dá um IP a cada Pod e faz os pacotes chegarem às outras máquinas. Por isso o node só fica <code>Ready</code> (pronto) depois que ele é instalado.',
      ia: ['o que é CNI, para que serve um plugin de rede no Kubernetes e as diferenças entre Flannel, Calico e Cilium', 'dois nodes com um Pod em cada, mostrando um pacote que não chega sem plugin e chega com plugin'],
      txt: `<p>O Kubernetes não traz a rede dos Pods pronta. Ele define um padrão, o [[CNI]], e você instala um <b>plugin</b> que segue esse padrão.</p>`,
      m: 'Tente enviar um pacote sem plugin. Depois, instale um e tente de novo.',
      w(el, done) {
        let p = '', st = '', tried = false, m = 'Cluster recém-criado, ainda sem rede.';
        const N = { Flannel: 'simples, só conecta os Pods. Sozinho, ele não aplica Network Policies.', Calico: 'conecta os Pods e aplica Network Policies.', Cilium: 'conecta, aplica Network Policies e mostra o tráfego em detalhes. Usa uma tecnologia do Linux chamada eBPF.' };
        const nd = (n, ip) => `<div class="box ${p ? 'ok' : 'bad'}"><h3>:i-cooking-pot: ${n}: ${p ? 'Ready' : 'NotReady'}</h3>${p ? pod(':i-container: ' + ip) : pod(':i-hourglass: sem IP', 'wait', n)}</div>`;
        const draw = () => paint(el, `<div class="row">${btn('go', ':i-send: Enviar pacote', { c: 'main' })}<span>Plugin:</span>${Object.keys(N).map(x => btn('p', x, { v: x, c: p === x ? 'on' : '' })).join('')}</div>
          <div class="grid2">${nd('cozinha-1', '10.0.1.5')}${nd('cozinha-2', '10.0.2.8')}</div>${track('Pod A', 'Pod B', st)}${msg(m, st === 'ok' ? 'ok' : st ? 'bad' : '')}`);
        on(el, { p(v) { p = v; st = ''; m = `<b>${v}</b>: ${N[v]}`; draw(); }, go() {
          if (p) { st = 'ok'; m = 'Chegou, mesmo estando em outra máquina.'; } else { st = 'no'; tried = true; m = 'Os Pods nem têm IP. Falta instalar um plugin de rede.'; }
          draw(); if (p && tried) done();
        } });
        draw();
      },
      after: 'O plugin dá um IP a cada Pod e faz os Pods se enxergarem entre máquinas. Em entrevista, saiba citar dois: <b>Calico</b> e <b>Cilium</b>, por exemplo.',
      ana: 'O Kubernetes define o <b>formato da tomada</b>. O plugin é quem passa a fiação.',
    },
    {
      t: 'DNS interno: chamando pelo nome',
      c: [
        [':i-book-user:', 'O que é DNS?', 'A agenda de contatos da rede. Você procura pelo nome, e ela devolve o IP. É o que acontece também quando você abre um site.'],
        [':i-folder:', 'O que é um namespace?', 'Uma divisão do cluster, como uma pasta. Dois times podem ter um Service chamado <code>api</code> sem conflito, cada um na sua.'],
      ],
      pq: 'Quando você usa um nome curto, o Pod completa com o namespace <b>dele</b>. Procurar <code>pagamento</code> vira <code>pagamento.loja</code>, que não existe, porque esse Service mora em <code>financeiro</code>. Ao escrever <code>pagamento.financeiro</code>, você diz em qual pasta procurar.',
      fig: [':i-container: Pod pergunta o nome', '→', ':i-book-user: CoreDNS', '→', ':i-house: IP do Service'],
      ia: ['como funciona o DNS interno do Kubernetes e por que o nome curto de um Service só funciona no mesmo namespace', 'um Pod perguntando ao CoreDNS por um Service do mesmo namespace e por um de outro namespace'],
      txt: `<p>Ninguém decora IP. Dentro do cluster, o [[CoreDNS]] transforma o nome de um Service no IP dele.</p><p>Você está em um Pod do [[namespace]] <code>loja</code>. Existem dois Services: <code>api</code>, no namespace <code>loja</code>, e <code>pagamento</code>, no namespace <code>financeiro</code>.</p>`,
      m: 'Encontre os dois Services pelo nome.',
      w(el, done) {
        const R = { 'api.loja.svc.cluster.local': '10.96.0.20', 'pagamento.financeiro.svc.cluster.local': '10.96.0.35' }, got = new Set();
        el.innerHTML = `<form class="row"><label for="dns">Nome:</label><input id="dns" type="text" placeholder="api" autocapitalize="off" autocomplete="off" spellcheck="false"><button class="btn main">:i-search: Perguntar ao CoreDNS</button></form><div class="v"></div>`;
        const v = el.querySelector('.v');
        v.innerHTML = msg('Comece por <code>api</code>. Depois tente <code>pagamento</code>.');
        el.querySelector('form').onsubmit = e => {
          e.preventDefault();
          const n = el.querySelector('#dns').value.trim().toLowerCase().replace(/\.$/, ''); if (!n) return;
          const tries = [...['loja.svc.cluster.local', 'svc.cluster.local', 'cluster.local'].map(s => `${n}.${s}`), n];
          const i = tries.findIndex(t => R[t]);
          const list = (i < 0 ? tries : tries.slice(0, i + 1)).map((t, j) => `<div class="layer ${j === i ? 'top' : ''}">${j === i ? ':i-check:' : ':i-x:'} ${esc(t)}</div>`).join('');
          const hint = n === 'pagamento' ? 'O nome curto só funciona para Services do <b>mesmo namespace</b>. Tente juntar o namespace: <code>nome.namespace</code>.' : 'Nenhum Service com esse nome.';
          v.innerHTML = `<p class="small">O Pod tentou, nesta ordem:</p>${list}${i < 0 ? msg('Não encontrado. ' + hint, 'bad') : msg(`Achou! O IP é ${R[tries[i]]}.`, 'ok')}`;
          if (i >= 0) got.add(tries[i]);
          if (got.size === 2) done();
        };
      },
      after: 'O nome completo é <code>service.namespace.svc.cluster.local</code>. No mesmo namespace, basta o primeiro pedaço. Em outro, use <code>service.namespace</code>.',
      ana: 'Na sua casa, você chama "Ana". Na rua, precisa dizer <b>"Ana da família Souza"</b>.',
    },
    {
      t: 'Network Policy: o porteiro',
      c: [
        [':i-settings:', 'O que é a API aqui?', 'O programa que recebe os pedidos do site e conversa com o banco de dados. O site não precisa falar direto com o banco.'],
        [':i-lock:', 'Por que bloquear dentro do cluster?', 'Se um invasor tomar conta de um Pod, ele tenta alcançar os outros. Com menos caminhos abertos, o estrago é menor.'],
        [':i-log-in:', 'O que é ingress?', 'Entrada: as conexões que chegam ao Pod. As que saem dele se chamam <b>egress</b>.'],
      ],
      pq: 'Enquanto nenhuma política escolhe um Pod, ele aceita todo mundo. Basta uma regra de entrada escolher o banco para a lógica se inverter: só passa quem está na lista. E quem barra de verdade é o plugin de rede. O Kubernetes só guarda a regra, e por isso o Flannel sozinho a ignora.',
      ia: ['o que é uma Network Policy no Kubernetes, por que tudo é liberado por padrão e por que o plugin de rede precisa dar suporte', 'API, site e invasor tentando chegar ao banco de dados, antes e depois da Network Policy'],
      txt: `<p>Por padrão, <b>todo Pod fala com todo Pod</b>. Até um programa invadido consegue chegar ao banco de dados. Uma [[Network Policy]] diz quem pode entrar.</p>`,
      m: 'Deixe só a API chegar ao banco.',
      w(el, done) {
        let cni = 'Calico', deny = false, allow = false, st = {}, m = 'Teste primeiro como está.', c = '';
        const draw = () => paint(el, `<div class="row"><label class="tg"><input type="checkbox" data-a="deny" ${deny ? 'checked' : ''}> Bloquear tudo que entra no banco</label><label class="tg"><input type="checkbox" data-a="allow" ${allow ? 'checked' : ''}> Permitir a API no banco</label>
          <label>Plugin: <select data-a="cni">${['Calico', 'Flannel'].map(x => `<option ${x === cni ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
          <div>${track(':i-settings: API', ':i-database: Banco', st.api)}${track(':i-shopping-cart: Site', ':i-database: Banco', st.site)}${track(':i-venetian-mask: Invasor', ':i-database: Banco', st.inv)}</div>${btn('go', ':i-send: Enviar pacotes', { c: 'main' })}${msg(m, c)}
          ${allow ? `<pre>kind: NetworkPolicy
spec:
  podSelector:          # quem eu protejo
    matchLabels: { app: banco }
  ingress:              # quem pode entrar
    - from:
        - podSelector:
            matchLabels: { app: api }</pre>` : ''}`);
        const ch = f => v => { f(v); st = {}; m = 'Regras mudaram. Envie os pacotes de novo.'; c = ''; draw(); };
        on(el, { deny: ch(v => deny = v), allow: ch(v => allow = v), cni: ch(v => cni = v), go() {
          const en = cni === 'Calico', any = en && (deny || allow);
          st = { api: !any || allow ? 'ok' : 'no', site: any ? 'no' : 'ok', inv: any ? 'no' : 'ok' };
          if (!en && (deny || allow)) { m = 'As regras existem, mas este plugin não aplica Network Policies. Elas foram ignoradas, sem nenhum erro!'; c = 'bad'; }
          else if (!any) { m = 'Todo mundo entrou, até o invasor.'; c = 'bad'; }
          else if (!allow) { m = 'O banco está protegido, mas a API também ficou de fora. A loja parou.'; c = 'bad'; }
          else { m = 'Só a API entra.'; c = 'ok'; done(); }
          draw();
        } });
        draw();
      },
      after: 'Quando uma política protege um Pod, só entra o que foi permitido. As permissões se somam. E o plugin precisa dar suporte: troque para Flannel e teste de novo para ver a pegadinha.',
    },
    {
      t: 'O que ficou?',
      ia: ['uma revisão de rede no Kubernetes: CNI, CoreDNS, namespaces e Network Policy', 'o caminho de um pedido do site até o banco, marcando onde entram o DNS, o plugin de rede e a Network Policy'],
      txt: '', m: 'Acerte as 4 perguntas.',
      w: quiz([
        { q: 'O que um plugin CNI faz?', o: ['Dá IP aos Pods e conecta os Pods entre as máquinas', 'Guarda o estado do cluster', 'Cria as imagens dos containers'], h: 'Sem ele, os Pods ficaram sem IP.', e: 'Exemplos: Calico, Cilium e Flannel.' },
        { q: 'Um Pod do namespace <code>site</code> quer falar com o Service <code>estoque</code>, do namespace <code>loja</code>. Que nome usar?', o: ['estoque.loja', 'estoque', 'loja.estoque'], h: 'Primeiro o nome, depois a "família".', e: 'O nome completo também funciona: estoque.loja.svc.cluster.local.' },
        { q: 'Sem nenhuma Network Policy, quem consegue falar com o banco?', o: ['Qualquer Pod do cluster', 'Só Pods do mesmo namespace', 'Ninguém'], h: 'Lembre do primeiro teste com o invasor.', e: 'O padrão é tudo liberado.' },
        { q: 'Você criou uma Network Policy correta, mas nada foi bloqueado. O que verificar primeiro?', o: ['Se o plugin de rede aplica Network Policies', 'Se o container tem volume', 'Se o etcd tem backup'], h: 'Teve um plugin que ignorou as regras.', e: 'O Kubernetes aceita o arquivo mesmo quando o plugin não aplica a regra.' },
      ]),
      after: 'Módulo concluído. Agora vamos falar de Pods que moram em toda máquina e de discos.',
    },
  ],
});
