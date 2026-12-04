// Junta src/ em um único index.html, que abre com dois cliques e funciona sem internet.
import { readFileSync as r, writeFileSync } from 'node:fs';
const js = ['core', 'sims', 'docker', 'k8s', 'arquitetura', 'rede', 'storage', 'autoscaling', 'deploy', 'prova', 'app'];
// :i-nome: no texto vira um ícone de src/icons.json
const icons = JSON.parse(r('src/icons.json', 'utf8'));
const src = js.map(f => r(`src/${f}.js`, 'utf8')).join('\n').replace(/:i-([a-z0-9-]+):/g, (_, n) => {
  if (!icons[n]) throw Error('ícone desconhecido: ' + n);
  return `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
});
const { _: _license, ...draw } = icons;
const sprite = Object.entries(draw).map(([n, d]) => `<symbol id="i-${n}" viewBox="0 0 24 24">${d}</symbol>`).join('');
const css = r('src/style.css', 'utf8').replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${r('src/' + f, 'base64')})`);
writeFileSync('index.html', `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DevOps do Zero</title>
<meta name="description" content="Curso interativo de Docker e Kubernetes para quem está começando do zero.">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 28'><rect fill='%231b4fb8' width='28' height='28' rx='8'/><path fill='%23ffc933' d='M3 19a11 11 0 0 1 22 0z'/></svg>">
<script>
// tema escolhido pela pessoa ou, se ela não escolheu, o do computador
{ let t; try { t = localStorage.getItem('devops-do-zero-tema'); } catch {}
document.documentElement.dataset.tema = t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro'); }
</script>
<!-- Arquivo gerado por build.mjs. Edite os arquivos em src/. -->
<style>
${css}</style>
</head>
<body>
<!-- Ícones: Lucide (licença ISC). Fonte: Lexend (SIL OFL 1.1). -->
<svg hidden aria-hidden="true">${sprite}</svg>
<div id="app"></div>
<div id="pop" role="status" hidden></div>
<script>
'use strict';
${src}</script>
</body>
</html>
`);
console.log('index.html gerado');
