// Junta src/ em um único index.html, que abre com dois cliques e funciona sem internet.
import { readFileSync as r, writeFileSync } from 'node:fs';
const js = ['core', 'sims', 'docker', 'k8s', 'arquitetura', 'rede', 'storage', 'autoscaling', 'deploy', 'prova', 'app'];
const src = js.map(f => r(`src/${f}.js`, 'utf8')).join('\n');
writeFileSync('index.html', `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DevOps do Zero</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🥟</text></svg>">
<!-- Arquivo gerado por build.mjs. Edite os arquivos em src/. -->
<style>
${r('src/style.css', 'utf8')}</style>
</head>
<body>
<div id="app"></div>
<div id="pop" role="status" hidden></div>
<script>
'use strict';
${src}</script>
</body>
</html>
`);
console.log('index.html gerado');
