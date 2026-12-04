// Simuladores pequenos dos comandos docker e kubectl
const table = rows => rows.map(r => r.map((c, i) => i === r.length - 1 ? c : String(c).padEnd(Math.max(...rows.map(x => String(x[i]).length)) + 3)).join('')).join('\n');

function dockerSim() {
  const s = { imgs: [], cs: [] };
  s.run = cmd => {
    const a = cmd.split(' ');
    if (a[0] === 'ls') return 'Dockerfile   package.json   server.js';
    if (a[0] === 'cat' && a[1] === 'Dockerfile') return 'FROM node:22-alpine\nWORKDIR /app\nCOPY package.json .\nRUN npm install\nCOPY . .\nCMD ["node", "server.js"]';
    if (a[0] !== 'docker') return `${a[0]}: comando não encontrado neste treino. Os comandos aqui começam com "docker".`;
    const find = n => s.cs.find(c => c.name === n || c.id === n);
    const none = n => n ? `Error: No such container: ${n}` : 'Faltou dizer o nome do container.';
    switch (a[1]) {
      case 'build': {
        const i = a.indexOf('-t');
        if (a.at(-1) !== '.') return 'ERROR: faltou o ponto no final. Ele quer dizer "use os arquivos desta pasta".';
        if (i < 0 || a[i + 1] === '.') return 'Faltou dar um nome à imagem com -t nome:versão.';
        const [n, t = 'latest'] = a[i + 1].split(':');
        s.imgs = s.imgs.filter(x => x.n !== n || x.t !== t).concat({ n, t, id: rid(12) });
        return `[1/5] FROM node:22-alpine\n[2/5] WORKDIR /app\n[3/5] COPY package.json .\n[4/5] RUN npm install\n[5/5] COPY . .\n=> imagem pronta: ${n}:${t}`;
      }
      case 'images': return table([['REPOSITORY', 'TAG', 'IMAGE ID'], ...s.imgs.map(x => [x.n, x.t, x.id])]);
      case 'run': {
        let d = false, port = '', name = '', img = '';
        for (let i = 2; i < a.length; i++) {
          if (a[i] === '-d') d = true;
          else if (a[i] === '-p') port = a[++i] || '';
          else if (a[i] === '--name') name = a[++i] || '';
          else if (a[i] === '-v') i++;
          else if (!img) img = a[i];
        }
        if (!img) return 'Faltou dizer qual imagem usar, no final do comando.';
        const [n, t = 'latest'] = img.split(':');
        if (!s.imgs.some(x => x.n === n && x.t === t)) return `Unable to find image '${n}:${t}' locally\nConfira o nome e a versão com: docker images`;
        name ||= 'pastel_' + rid(4);
        if (find(name)) return `Error: Conflict. O nome "${name}" já está em uso.\nPara apagar o antigo e tentar de novo: docker rm -f ${name}`;
        if (port && s.cs.some(c => c.up && c.port.split(':')[0] === port.split(':')[0])) return 'Error: port is already allocated (essa porta já está ocupada).\nVeja quem está usando com docker ps e apague com docker rm -f NOME';
        s.cs.push({ id: rid(12), name, img, port, up: true, d });
        return d ? s.cs.at(-1).id : 'Loja aberta na porta 3000\n(Sem -d, o terminal de verdade ficaria preso aqui mostrando os logs.)';
      }
      case 'ps': return table([['CONTAINER ID', 'IMAGE', 'STATUS', 'PORTS', 'NAMES'], ...s.cs.filter(c => c.up || a.includes('-a')).map(c => [c.id, c.img, c.up ? 'Up 5 seconds' : 'Exited (0)', c.up && c.port ? c.port.replace(':', '->') + '/tcp' : '-', c.name])]);
      case 'logs': return find(a[2]) ? 'Loja aberta na porta 3000\nPedido recebido: 2 pastéis de queijo' : none(a[2]);
      case 'stop': case 'start': { const c = find(a[2]); if (!c) return none(a[2]); c.up = a[1] === 'start'; return a[2]; }
      case 'rm': {
        const f = a.includes('-f'), n = a.slice(2).find(x => x !== '-f'), c = find(n);
        if (!c) return none(n);
        if (c.up && !f) return `Error: o container "${n}" está rodando. Pare antes com: docker stop ${n}`;
        s.cs = s.cs.filter(x => x !== c); return n;
      }
      default: return 'Aqui funcionam: docker build, images, run, ps, logs, stop, start e rm.';
    }
  };
  s.view = () => `<div class="box"><h3>:i-package: Imagens</h3><div class="pods">${s.imgs.map(x => pod(`${esc(x.n)}:${esc(x.t)}`, 'ds', x.id)).join('') || '<span class="small">nenhuma ainda</span>'}</div></div>
    <div class="box"><h3>:i-container: Containers</h3><div class="pods">${s.cs.map(c => pod(`${esc(c.name)} ${c.up ? 'ligado' : 'parado'}`, c.up ? '' : 'wait', c.id + c.up)).join('') || '<span class="small">nenhum ainda</span>'}</div></div>`;
  return s;
}

function kubeSim(deployed) {
  const REAL = ['pastelapp:1.0', 'pastelapp:2.0'];
  const s = { dep: null, pods: [], hist: [] };
  const hash = {}, h = img => hash[img] ||= rid(9);
  const mk = img => ({ n: `loja-${h(img)}-${rid()}`, img, ok: REAL.includes(img) });
  const fill = () => {
    const good = s.pods.filter(p => p.ok);
    while (good.length < s.dep.n) { const p = mk(s.dep.stable); s.pods.push(p); good.push(p); }
    good.slice(s.dep.n).forEach(p => s.pods.splice(s.pods.indexOf(p), 1));
  };
  // Imagem boa troca todos os Pods; imagem ruim cria só um Pod novo, que trava, e os antigos seguem no ar
  const roll = img => {
    s.dep.img = img;
    if (REAL.includes(img)) { if (s.dep.stable !== img) s.pods = []; else s.pods = s.pods.filter(p => p.ok); s.dep.stable = img; fill(); }
    else s.pods = s.pods.filter(p => p.ok).concat(mk(img));
  };
  const create = () => { s.dep = { n: 3, img: REAL[0], stable: REAL[0] }; fill(); };
  if (deployed) create();
  s.run = cmd => {
    const a = cmd.split(' ');
    if (a[0] === 'ls') return 'deployment.yaml';
    if (a[0] === 'cat' && a[1] === 'deployment.yaml') return 'kind: Deployment\nmetadata:\n  name: loja\nspec:\n  replicas: 3\n  ... (o mesmo arquivo da lição anterior)';
    if (a[0] !== 'kubectl') return `${a[0]}: comando não encontrado neste treino. Os comandos aqui começam com "kubectl".`;
    const isDep = x => x === 'deployment/loja' || x === 'deploy/loja';
    const noDep = 'Error from server (NotFound): deployments.apps "loja" not found';
    const find = n => s.pods.find(p => p.n === (n || '').replace(/^pod\//, ''));
    const noPod = n => n ? `Error from server (NotFound): pods "${n}" not found` : 'Faltou o nome do Pod. Copie de: kubectl get pods';
    const v = a[1], r = a[2] || '';
    if (v === 'get') {
      if (/^nodes?$/.test(r)) return table([['NAME', 'STATUS', 'ROLES'], ['gerencia', 'Ready', 'control-plane'], ['cozinha-1', 'Ready', '<none>'], ['cozinha-2', 'Ready', '<none>']]);
      if (/^(pods?|po)$/.test(r)) return s.pods.length ? table([['NAME', 'READY', 'STATUS'], ...s.pods.map(p => [p.n, p.ok ? '1/1' : '0/1', p.ok ? 'Running' : 'ImagePullBackOff'])]) : 'No resources found in default namespace.';
      if (/^(deployments?|deploy)$/.test(r)) return s.dep ? table([['NAME', 'READY'], ['loja', `${s.pods.filter(p => p.ok).length}/${s.dep.n}`]]) : 'No resources found in default namespace.';
      return 'Aqui funcionam: kubectl get nodes, get pods e get deployments.';
    }
    if (v === 'apply') {
      if (r !== '-f' || a[3] !== 'deployment.yaml') return 'error: use -f e o nome do arquivo: kubectl apply -f deployment.yaml';
      if (s.dep) return 'deployment.apps/loja unchanged';
      create(); return 'deployment.apps/loja created';
    }
    if (v === 'scale') {
      const n = +(cmd.match(/--replicas[= ](\d+)/) || [])[1];
      if (!s.dep) return noDep;
      if (!(isDep(r) || (/^deploy(ment)?$/.test(r) && a[3] === 'loja')) || Number.isNaN(n)) return 'error: o formato é kubectl scale deployment loja --replicas=5';
      if (n > 12) return 'Neste treino, use até 12 réplicas.';
      s.dep.n = n; fill(); return 'deployment.apps/loja scaled';
    }
    if (v === 'delete' && /^pods?$/.test(r)) {
      const p = find(a[3]); if (!p) return noPod(a[3]);
      s.pods.splice(s.pods.indexOf(p), 1);
      if (p.ok) fill(); else s.pods.push(mk(p.img));
      return `pod "${p.n}" deleted`;
    }
    if (v === 'logs') { const p = find(r); return p ? (p.ok ? 'Loja aberta na porta 3000' : 'Error: o container ainda não iniciou') : noPod(r); }
    if (v === 'describe' && /^pods?$/.test(r)) {
      const p = find(a[3]); if (!p) return noPod(a[3]);
      return `Name:    ${p.n}\nImage:   ${p.img}\nStatus:  ${p.ok ? 'Running' : 'Pending'}\nEvents:\n  ${p.ok ? 'Normal   Started   Started container loja' : `Warning  Failed    Failed to pull image "${p.img}": not found`}`;
    }
    if (v === 'set' && r === 'image') {
      const img = (a[4] || '').match(/^loja=(.+)$/)?.[1];
      if (!s.dep) return noDep;
      if (!isDep(a[3]) || !img) return 'error: o formato é kubectl set image deployment/loja loja=pastelapp:2.0';
      if (img !== s.dep.img) { s.hist.push(s.dep.img); roll(img); }
      return 'deployment.apps/loja image updated';
    }
    if (v === 'rollout') {
      if (!s.dep || !(isDep(a[3]) || a[4] === 'loja')) return s.dep ? 'error: o formato é kubectl rollout status deployment/loja' : noDep;
      if (r === 'status') return s.dep.img === s.dep.stable ? 'deployment "loja" successfully rolled out' : 'Waiting for deployment "loja" rollout to finish: 1 out of 3 new replicas have been updated...\n(No terminal de verdade, aperte Ctrl+C para sair.)';
      if (r === 'undo') { const p = s.hist.pop(); if (!p) return 'error: no rollout history found for deployment "loja"'; roll(p); return 'deployment.apps/loja rolled back'; }
    }
    return 'Aqui funcionam: kubectl get, apply, scale, delete pod, describe pod, logs, set image e rollout (status ou undo).';
  };
  s.view = () => `<div class="box"><h3>:i-ship-wheel: Deployment loja ${s.dep ? `(quer ${s.dep.n})` : ''}</h3><div class="pods">${s.pods.map(p => pod(p.n.slice(-5) + (p.ok ? '' : ' :i-triangle-alert:'), !p.ok ? 'dead' : p.img.endsWith('2.0') ? 'v2' : '', p.n)).join('') || '<span class="small">nenhum Pod ainda</span>'}</div><p class="small">${s.dep ? `No ar: ${s.dep.stable}` : 'O cluster está vazio.'}</p></div>`;
  return s;
}
