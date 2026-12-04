mod({
  id: 'deploy', ico: ':i-rocket:', t: 'Estratégias de deploy', d: 'Rolling update, blue-green e canary',
  steps: [
    {
      t: 'Três jeitos de trocar a versão',
      c: [
        [':i-octagon-x:', 'Por que não desligar e ligar de novo?', 'Porque, nesse intervalo, o cliente vê um erro. Um minuto na sexta à noite são muitos pastéis perdidos.'],
        [':i-users:', 'Por que manter duas versões juntas?', 'Para sempre haver alguém atendendo. Só que as duas precisam funcionar com o mesmo banco de dados, e isso exige cuidado.'],
      ],
      pq: 'As três estratégias respondem à mesma pergunta: <b>quem recebe a versão nova, e quando?</b> No rolling, os clientes mudam aos poucos, junto com os Pods. No blue-green, todos de uma vez. No canary, um grupo pequeno vai na frente.',
      ia: ['as estratégias de deploy rolling update, blue-green e canary, com vantagens e desvantagens', 'uma linha do tempo para cada estratégia, mostrando os Pods da versão 1 e da versão 2 em cada momento'],
      txt: `<p>A versão 2 está pronta. Fazer o [[deploy]] desligando tudo e ligando de novo deixaria a loja fora do ar. Existem jeitos melhores.</p>`,
      m: 'Veja as três estratégias até o fim.',
      w(el, done) {
        // [Pods v1, Pods v2, % dos clientes na v2, explicação]
        const F = {
          'Rolling update': [[4, 0, 0, 'Todos na versão 1.'], [3, 1, 25, 'Liga um Pod da versão 2 e tira um da versão 1.'], [2, 2, 50, 'As duas versões atendem ao mesmo tempo.'], [1, 3, 75, 'Quase lá.'], [0, 4, 100, 'Pronto. A loja nunca saiu do ar.']],
          'Blue-green': [[4, 0, 0, 'O ambiente "azul" atende os clientes.'], [4, 4, 0, 'Montamos o ambiente "verde" completo, sem clientes. Dá para testar com calma, mas ocupa o dobro de máquinas.'], [4, 4, 100, 'Viramos a chave: todos vão para o "verde" de uma vez. O "azul" fica de reserva.'], [0, 4, 100, 'Deu certo? O "azul" pode ser desligado.']],
          'Canary': [[9, 0, 0, 'Todos na versão 1.'], [9, 1, 10, 'Só 10% dos clientes recebem a versão 2. Observamos erros e reclamações.'], [5, 5, 50, 'Tudo bem? Aumentamos para 50%.'], [0, 10, 100, 'Nenhum problema. Liberado para todos.']],
        };
        let k = 'Rolling update', n = 0; const seen = new Set();
        const draw = () => { const [a, b, p, t] = F[k][n]; paint(el, `<div class="row">${Object.keys(F).map(x => btn('k', (seen.has(x) ? ':i-check: ' : '') + x, { v: x, c: x === k ? 'on' : '' })).join('')}</div>
          <div class="pods">${Array.from({ length: a }, (_, i) => pod('v1', '', k + 'a' + i)).join('')}${Array.from({ length: b }, (_, i) => pod('v2', 'v2', k + 'b' + i)).join('')}</div>
          <b>Clientes na versão 2: ${p}%</b>${meter(p)}${btn('n', 'Próximo passo', { c: 'main', off: n === F[k].length - 1 })}${msg(t)}`); };
        on(el, { k(v) { k = v; n = 0; draw(); }, n() { n++; if (n === F[k].length - 1) seen.add(k); draw(); if (seen.size === 3) done(); } });
        draw();
      },
      after: 'O <b>rolling update</b> é o padrão do Deployment. Blue-green e canary você monta com Services e labels, ou com ferramentas como o Argo Rollouts.',
      ana: 'O nome canary vem dos <b>canários</b> levados às minas de carvão: eles percebiam o gás antes dos mineiros.',
    },
    {
      t: 'E se a versão nova tiver um bug?',
      c: [
        [':i-bug:', 'O que é um bug?', 'Um defeito no programa. Os testes pegam muitos, mas alguns só aparecem com clientes de verdade.'],
        [':i-stethoscope:', 'O que é monitoramento?', 'Programas que medem o app o tempo todo: quantos erros, quanta demora. São eles que avisam que algo vai mal.'],
      ],
      pq: 'O estrago depende de quantos clientes estão na versão ruim e por quanto tempo. No blue-green, eram todos. No canary, só 10%, durante o mesmo tempo. No rolling, o número cresceu a cada passo e diminuiu aos poucos na volta.',
      fig: [':i-users: Clientes na versão 2', '×', ':i-timer: Tempo', '=', ':i-bomb: Estrago'],
      ia: ['por que um bug atinge quantidades diferentes de clientes em rolling update, blue-green e canary', 'um gráfico simples para cada estratégia, com o tempo na horizontal e os clientes afetados na vertical'],
      txt: `<p>São 100 clientes a cada instante. O monitoramento demora um pouco para notar o erro, e então é feito o [[rollback]].</p>`,
      m: 'Lance uma versão boa. Depois, lance uma com bug e compare.',
      w(el, done) {
        const N = ['Rolling update', 'Blue-green', 'Canary'];
        const good = [t => Math.min(100, t * 10), t => t < 4 ? 0 : 100, t => [0, 10, 10, 10, 50, 50][t] ?? 100];
        const bug = [t => [0, 10, 20, 30, 20, 10][t] ?? 0, t => t >= 4 && t < 7 ? 100 : 0, t => t >= 1 && t < 4 ? 10 : 0];
        const pods = [p => [10 - p / 10, p / 10], (p, t, b) => [!b && t >= 8 ? 0 : 10, t < 1 ? 0 : 10], p => [10 - p / 10, p / 10]];
        let t = 0, isBug = false, live = false, hit = [0, 0, 0], ran = new Set(), m = 'Escolha o que lançar.';
        const draw = () => paint(el, `<div class="row">${btn('go', ':i-rocket: Lançar versão boa', { v: 'ok', c: 'main', off: live })}${btn('go', ':i-bug: Lançar versão com bug', { v: 'bug', c: 'bad', off: live })}</div>
          <div class="grid3">${N.map((n, i) => { const p = (isBug ? bug : good)[i](t), [a, b] = pods[i](p, t, isBug); return `<div class="box"><h3>${n}</h3><div class="pods">${Array.from({ length: a }, (_, j) => pod('1', '', `${i}a${j}`)).join('')}${Array.from({ length: b }, (_, j) => pod('2', 'v2', `${i}b${j}`)).join('')}</div><span class="small">${p}% na versão 2</span>${meter(p, isBug)}<span class="small">Clientes que pegaram o bug</span><span class="num">${hit[i]}</span></div>`; }).join('')}</div>${msg(m)}<p class="small">Números ilustrativos.</p>`);
        on(el, { go(v) {
          isBug = v === 'bug'; t = 0; hit = [0, 0, 0]; live = true; m = 'Lançando…'; draw();
          const id = setInterval(() => {
            t++; if (isBug) hit = hit.map((h, i) => h + bug[i](t));
            if (t >= 10) { clearInterval(id); live = false; ran.add(v); m = isBug ? 'O canary atingiu menos gente. O blue-green voltou na hora, mas todos já tinham recebido a versão nova.' : 'Deu certo nos três. Repare que o blue-green usou o dobro de Pods durante a troca.'; if (ran.size === 2) done(); }
            draw();
          }, 800);
          timers.push(id);
        } });
        draw();
      },
      after: 'Nenhuma é sempre a melhor. <b>Rolling</b> é simples e barata, <b>blue-green</b> volta rápido e custa mais, <b>canary</b> arrisca menos gente e exige bom monitoramento.',
    },
    {
      t: 'Incidente: a versão que não sobe',
      c: [
        [':i-search:', 'Por onde começo a investigar?', '<code>get pods</code> mostra <b>qual</b> Pod está mal. <code>describe pod</code> mostra <b>por quê</b>, na parte Events (acontecimentos).'],
        [':i-undo-2:', 'Por que voltar antes de consertar?', 'Porque assim o risco acaba primeiro, e você procura a causa com calma.'],
      ],
      pq: 'A imagem 3.0 nunca foi enviada ao registry. Lembra do <code>docker push</code>? O node tentou baixar algo que não existe e ficou repetindo a tentativa. Como o Pod novo nunca ficou pronto, o Kubernetes manteve os antigos atendendo.',
      ia: ['o que é ImagePullBackOff no Kubernetes, quais são as causas comuns e como investigar e voltar a versão', 'uma árvore de decisão para investigar um Pod que não sobe, com o comando kubectl de cada passo'],
      txt: `<p>A versão 2.0 vai para o ar. Logo depois, a Bia pede a 3.0, mas esqueceu de um detalhe. Descubra qual e conserte.</p>`,
      m: 'Complete a lista de tarefas.',
      w: term(() => {
        const s = kubeSim(true), bad = () => s.pods.find(p => !p.ok);
        return { run: s.run, view: s.view, tasks: [
          { t: 'Coloque a versão 2.0 no ar', c: 'kubectl set image deployment/loja loja=pastelapp:2.0', ok: () => s.dep.stable === 'pastelapp:2.0' },
          { t: 'Confira se a troca terminou', c: 'kubectl rollout status deployment/loja', ok: c => /^kubectl rollout status/.test(c) },
          { t: 'Agora tente a versão 3.0', c: 'kubectl set image deployment/loja loja=pastelapp:3.0', ok: () => s.dep.img === 'pastelapp:3.0' },
          { t: 'Algo está estranho. Liste os Pods', c: 'kubectl get pods', ok: c => /^kubectl get (pods?|po)$/.test(c) },
          { t: 'Investigue o Pod com problema', get c() { return bad() ? `kubectl describe pod ${bad().n}` : 'kubectl set image deployment/loja loja=pastelapp:3.0'; }, ok: (c, r) => /Failed to pull/.test(r) },
          { t: 'A imagem 3.0 não existe no registry. Volte para a versão anterior', c: 'kubectl rollout undo deployment/loja', ok: () => s.dep.img === 'pastelapp:2.0' && !bad() },
        ] };
      }),
      after: '<code>ImagePullBackOff</code> quer dizer que a imagem não pôde ser baixada. E a loja não caiu: no rolling update, os Pods antigos continuam atendendo enquanto os novos não ficam prontos.',
    },
    {
      t: 'Qual estratégia usar?',
      ia: ['como escolher entre rolling update, blue-green e canary e como justificar a escolha em uma entrevista', 'uma árvore de decisão que termina em uma das três estratégias'],
      txt: '', m: 'Escolha a estratégia para cada situação.',
      w: match([
        ['Quero testar a novidade com 5% dos clientes primeiro', 'Canary', 'pouca gente vê primeiro.'],
        ['Quero o padrão do Kubernetes, sem ferramenta extra', 'Rolling update', 'já vem no Deployment.'],
        ['Quero os dois ambientes prontos e voltar em segundos', 'Blue-green', 'basta virar a chave de volta.'],
        ['Tenho poucas máquinas e não posso dobrar os Pods', 'Rolling update', 'troca aos poucos.'],
      ], ['Rolling update', 'Blue-green', 'Canary']),
      after: 'Em entrevista, diga a estratégia <b>e o motivo</b>. O motivo vale mais.',
    },
    {
      t: 'O que ficou?',
      ia: ['uma revisão de estratégias de deploy, rollback e monitoramento', 'as três estratégias lado a lado, com custo, risco e velocidade para voltar atrás'],
      txt: '', m: 'Acerte as 3 perguntas.',
      w: quiz([
        { q: 'Qual é a desvantagem do blue-green?', o: ['Precisa do dobro de recursos durante a troca', 'A loja sempre sai do ar', 'Não permite voltar atrás'], h: 'Havia dois ambientes completos.', e: 'Em troca, o rollback é muito rápido.' },
        { q: 'O que é indispensável para um canary funcionar bem?', o: ['Monitorar a versão nova', 'Desligar a versão antiga antes', 'Ter só um Pod'], h: 'De que adianta o canário se ninguém olha para ele?', e: 'São as medidas que dizem se dá para avançar.' },
        { q: 'Que comando desfaz o último deploy?', o: ['kubectl rollout undo deployment/loja', 'kubectl delete pod loja', 'docker stop loja'], h: 'Você usou no incidente.', e: 'Ele volta para a versão anterior do Deployment.' },
      ]),
      after: 'Você terminou todas as lições. Agora é a hora da prova final.',
    },
  ],
});
