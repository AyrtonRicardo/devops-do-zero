// Simulador de tráfego usado em duas lições. Cada Pod aguenta 130 pedidos/s e o alvo do HPA é 100.
const scaleSim = withNodes => (el, done) => {
  let traf = 150, auto = withNodes, ca = false, pods = [rid(), rid()], ready = new Set(pods), nodes = 1, idle = 0, wait = 0, up = false, stuck = false;
  const CAP = 4, MAX = 12;
  el.innerHTML = `<div class="row"><label class="tg"><input type="checkbox" data-a="sw"> ${withNodes ? 'Ligar o Cluster Autoscaler' : 'Ligar o HPA'}</label></div>
    <label>Movimento: <b class="tv"></b> pedidos por segundo<input type="range" min="50" max="1200" step="50" value="150" data-a="tr"></label><div class="v"></div>`;
  const v = el.querySelector('.v');
  const draw = () => {
    el.querySelector('.tv').textContent = traf;
    const run = pods.filter(p => ready.has(p)).length, served = Math.min(traf, run * 130), lost = traf - served, use = Math.min(100, Math.round(traf / (run * 130 || 1) * 100));
    const chip = p => ready.has(p) ? pod(':i-container:', '', p) : pod(':i-hourglass:', 'wait', p + 'w');
    const inNodes = withNodes ? pods.slice(0, nodes * CAP) : pods, out = pods.slice(inNodes.length);
    paint(v, `<div class="grid3"><div class="box"><h3>Pods</h3><span class="num">${run}</span></div><div class="box ${use > 90 ? 'bad' : ''}"><h3>Uso de cada Pod</h3>${meter(use, use > 90)}${use}%</div><div class="box ${lost ? 'bad' : 'ok'}"><h3>Clientes sem resposta</h3><span class="num">${lost}</span></div></div>
      <div class="grid3">${withNodes ? Array.from({ length: nodes }, (_, i) => `<div class="box"><h3>:i-cooking-pot: cozinha-${i + 1}</h3><div class="pods">${inNodes.slice(i * CAP, i * CAP + CAP).map(chip).join('')}</div></div>`).join('') : ''}</div>
      ${withNodes ? (out.length ? `<div class="box bad"><h3>Pending: não cabem em nenhuma máquina</h3><div class="pods">${out.map(chip).join('')}</div></div>` : '') : `<div class="pods">${pods.map(chip).join('')}</div>`}
      ${msg(lost ? (withNodes && out.length ? 'O HPA pediu mais Pods, mas falta máquina.' : 'Os Pods não estão dando conta.') : 'Todo mundo está sendo atendido.', lost ? 'bad' : 'ok')}`);
    return { lost, out: out.length };
  };
  on(el, { tr(x) { traf = +x; draw(); }, sw(x) { if (withNodes) ca = x; else auto = x; } });
  every(() => {
    const room = withNodes ? nodes * CAP : MAX;
    pods.slice(0, room).forEach(p => ready.add(p));
    if (auto) {
      const want = Math.min(MAX, Math.max(2, Math.ceil(traf / 100)));
      while (pods.length < want) pods.push(rid());
      pods.length = want;
    }
    if (withNodes && ca) {
      if (pods.length > nodes * CAP) { if (++wait >= 2) { nodes++; wait = 0; } } else wait = 0;
      if (nodes > 1 && pods.length <= (nodes - 1) * CAP) { if (++idle >= 4) { nodes--; idle = 0; } } else idle = 0;
    }
    const r = draw();
    if (withNodes) { if (!ca && r.out) stuck = true; if (stuck && ca && !r.out && nodes > 1 && !r.lost) done(); }
    else { if (auto && traf >= 800 && !r.lost) up = true; if (up && auto && traf <= 300 && pods.length <= 3) done(); }
  }, 800);
  draw();
};

mod({
  id: 'autoscaling', ico: ':i-trending-up:', t: 'Autoscaling', d: 'HPA, VPA e Cluster Autoscaler',
  steps: [
    {
      t: 'HPA: mais Pods',
      c: [
        [':i-cpu:', 'O que é CPU?', 'A parte do computador que faz as contas. Perto de 100%, ela não dá conta, e os pedidos formam fila.'],
        [':i-banknote:', 'Por que não deixar 12 Pods sempre ligados?', 'Porque máquina ligada custa dinheiro. Na terça de manhã, 2 Pods bastam.'],
      ],
      pq: 'O HPA olha o uso médio dos Pods. Se passa do alvo, ele aumenta as réplicas, e o trabalho se divide. Quando o uso cai, faz o contrário. Ele espera antes de reduzir porque o movimento pode voltar logo.',
      fig: [':i-trending-up: Mais clientes', '→', ':i-flame: CPU sobe', '→', ':i-container: Mais Pods', '→', ':i-trending-down: CPU desce'],
      ia: ['como o HPA do Kubernetes decide quantos Pods criar, com a conta feita passo a passo', 'a CPU subindo, o HPA criando Pods e a CPU voltando ao normal'],
      txt: `<p>Sexta à noite, todo mundo quer pastel. O [[HPA]] mede o uso dos Pods e muda a <b>quantidade</b> deles.</p>`,
      m: 'Ligue o HPA, suba o movimento para 800 ou mais e espere todos serem atendidos. Depois, baixe para 300 ou menos.',
      w: scaleSim(false),
      after: 'O HPA sobe e desce a quantidade de Pods. Para medir o uso de CPU, o cluster precisa do <b>metrics-server</b>. Na vida real, ele espera alguns minutos antes de diminuir.',
      ana: 'Fila grande? Chame <b>mais cozinheiros</b>.',
    },
    {
      t: 'Cluster Autoscaler: mais máquinas',
      c: [
        [':i-brick-wall:', 'Por que um Pod não cabe?', 'Cada Pod reserva um pouco de CPU e memória. Quando as reservas enchem a máquina, o próximo fica esperando.'],
        [':i-cloud:', 'De onde vem a máquina nova?', 'Da nuvem: empresas como Amazon, Google e Microsoft alugam computadores que ligam em poucos minutos.'],
      ],
      pq: 'O HPA muda o número de Pods, mas não sabe criar máquinas. Os Pods sem lugar ficam <code>Pending</code>, e é esse sinal que o Cluster Autoscaler procura. Primeiro falta espaço, depois chega a máquina. Por isso há uma demora.',
      fig: [':i-container: Mais Pods', '→', ':i-hourglass: Falta espaço', '→', ':i-cooking-pot: Máquina nova'],
      ia: ['como o Cluster Autoscaler funciona e como ele trabalha junto com o HPA', 'Pods em Pending por falta de espaço, uma máquina nova entrando no cluster e os Pods sendo colocados nela'],
      txt: `<p>Mais Pods precisam de mais espaço. Aqui cada máquina comporta 4 Pods e o HPA já está ligado. O [[Cluster Autoscaler]] adiciona máquinas quando há Pods sem lugar.</p>`,
      m: 'Suba o movimento até faltar máquina. Depois, ligue o Cluster Autoscaler.',
      w: scaleSim(true),
      after: 'Ele age quando vê Pods <code>Pending</code> por falta de espaço, e remove máquinas que ficaram sobrando. O HPA e o Cluster Autoscaler trabalham muito bem juntos.',
      ana: 'Não cabe mais cozinheiro? <b>Abra outra cozinha</b>.',
    },
    {
      t: 'VPA: Pods do tamanho certo',
      c: [
        [':i-ruler:', 'O que é reservar memória?', 'No YAML, você diz quanto o Pod precisa (<code>requests</code>) e o máximo que ele pode usar (<code>limits</code>). O primeiro ajuda a achar espaço. O segundo protege os vizinhos.'],
        [':i-circle-question-mark:', 'Por que não reservar bastante e pronto?', 'Porque a reserva ocupa lugar na máquina mesmo sem uso. Reservas grandes demais enchem as máquinas e aumentam a conta.'],
      ],
      pq: 'Quando o container passa do limite de memória, ele é encerrado para não prejudicar os outros. O VPA observa o consumo ao longo do tempo e aproxima a reserva do uso real.',
      ia: ['o que são requests e limits no Kubernetes, o que é OOMKilled e como o VPA ajuda', 'três Pods: um com memória de menos, um com memória de sobra e um do tamanho certo'],
      txt: `<p>Cada Pod reserva um pedaço de memória. Reservou pouco, o container é morto. Reservou demais, você paga por memória parada. O [[VPA]] ajusta o <b>tamanho</b> do Pod.</p>`,
      m: 'Sem o VPA, aumente a memória usada até o Pod cair. Depois, ligue o VPA.',
      w(el, done) {
        let use = 200, vpa = false, oom = false;
        el.innerHTML = `<label class="tg"><input type="checkbox" data-a="sw"> Ligar o VPA</label><label>Memória que o app usa: <b class="tv"></b> MB<input type="range" min="50" max="900" step="50" value="200" data-a="u"></label><div class="v"></div>`;
        const draw = () => {
          const res = vpa ? Math.round(use * 1.2) : 400, bad = use > res, waste = !bad && use < res * .5;
          el.querySelector('.tv').textContent = use;
          paint(el.querySelector('.v'), `<div class="box ${bad ? 'bad' : 'ok'}" style="width:${25 + res / 1080 * 75}%"><h3>${bad ? ':i-bomb: OOMKilled' : ':i-container: loja'}</h3>${meter(use / res * 100, bad)}<span class="small">limite de ${res} MB</span></div>${msg(bad ? 'O app passou do limite e o container foi morto por falta de memória (OOMKilled).' : waste ? 'Funciona, mas mais da metade da memória está parada.' : 'Tamanho adequado.', bad ? 'bad' : waste ? '' : 'ok')}`);
          if (bad) oom = true;
          if (oom && vpa) done();
        };
        on(el, { sw(v) { vpa = v; draw(); }, u(v) { use = +v; draw(); } });
        draw();
      },
      after: 'O VPA não vem instalado por padrão. Para mudar o tamanho, ele costuma recriar o Pod. Evite usar HPA e VPA juntos olhando a mesma medida, como CPU: um atrapalha o outro.',
      ana: 'O cozinheiro está apertado? Dê a ele <b>uma bancada maior</b>.',
    },
    {
      t: 'Qual deles resolve?',
      ia: ['como escolher entre HPA, VPA e Cluster Autoscaler, com um exemplo do dia a dia para cada um', 'uma árvore de decisão que começa em "meu app está lento" e termina em um dos três'],
      txt: '', m: 'Escolha o autoscaler certo para cada situação.',
      w: match([
        ['O movimento dobrou e os Pods estão com a CPU alta', 'HPA', 'mais Pods dividem o trabalho.'],
        ['Há Pods Pending porque as máquinas estão cheias', 'Cluster Autoscaler', 'é preciso mais máquinas.'],
        ['O app reserva 2 GB e usa só 200 MB', 'VPA', 'o tamanho do Pod está errado.'],
        ['De madrugada, sobram máquinas vazias', 'Cluster Autoscaler', 'ele também remove máquinas.'],
      ], ['HPA', 'VPA', 'Cluster Autoscaler']),
      after: 'Resumo: <b>HPA</b> muda a quantidade, <b>VPA</b> muda o tamanho, <b>Cluster Autoscaler</b> muda as máquinas.',
    },
    {
      t: 'O que ficou?',
      ia: ['uma revisão de HPA, VPA e Cluster Autoscaler, incluindo a conta que o HPA faz', 'os três lado a lado: mais Pods, Pods maiores e mais máquinas'],
      txt: `<p>A conta do HPA é simples:</p><pre>Total de Pods = Pods atuais × (uso atual ÷ uso desejado)</pre><p>Se der número quebrado, arredonde para cima.</p>`,
      m: 'Acerte as 3 perguntas.',
      w: quiz([
        { q: 'Há 4 Pods com 90% de CPU. O alvo é 60%. Quantos Pods o HPA vai querer?', o: ['6', '5', '8'], h: '90 ÷ 60 = 1,5. Agora multiplique por 4.', e: '4 × 1,5 = 6.' },
        { q: 'O HPA pediu 10 Pods, mas 3 estão Pending por falta de espaço. Quem resolve?', o: ['Cluster Autoscaler', 'VPA', 'CoreDNS'], h: 'Falta máquina.', e: 'Ele adiciona nodes até os Pods caberem.' },
        { q: 'O que significa OOMKilled?', o: ['O container foi morto por passar do limite de memória', 'O node foi desligado', 'A imagem não foi encontrada'], h: 'OOM vem de "out of memory".', e: 'Corrija o limite ou descubra por que o app gasta tanto.' },
      ]),
      after: 'Módulo concluído. Falta aprender a trocar a versão do app sem derrubar a loja.',
    },
  ],
});
