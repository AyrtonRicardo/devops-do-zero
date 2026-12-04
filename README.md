# 🥟 DevOps do Zero

Um curso interativo de **Docker e Kubernetes** para quem nunca mexeu com isso. Você aprende clicando, quebrando e consertando coisas, e no final faz uma prova no estilo de entrevista.

**Não precisa instalar nada.** Só um navegador, como Chrome, Edge ou Firefox.

## Como começar

1. Abra **https://ayrtonricardo.github.io/devops-do-zero/**
2. Clique em **Começar**.

Pronto! Funciona no computador e no celular.

<details>
<summary>Quero usar sem internet</summary>

1. Na lista de arquivos desta página, clique em **`index.html`**. Vai aparecer um monte de código. É normal, pode ignorar.
2. No canto direito, acima do código, clique no botão de **baixar** (a setinha para baixo, "Download raw file").
3. Abra o arquivo baixado com **dois cliques**.

</details>

## Como estudar

- Siga os módulos **na ordem**. Cada um usa o que você viu no anterior.
- Cada lição tem uma missão. Quando ela ficar verde, com um sinal de certo, você terminou.
- Palavra sublinhada de azul? Clique nela para ver o que significa.
- Travou? No fim de cada lição, abra **Não entendeu? Peça ajuda a uma IA**. Ali tem um texto pronto para copiar e colar no ChatGPT, Claude ou Gemini.
- Faça um módulo por dia, sem pressa. O curso todo leva de 6 a 9 horas.
- Prefere fundo escuro? Clique na **lua**, no canto de cima. O sol volta para o claro.
- Quer treinar falando? Em **Treino de entrevista** tem um texto pronto para uma IA entrevistar você por voz.
- Quer fazer tudo de novo? Na página inicial, clique em **Recomeçar do zero**.
- Seu progresso fica salvo no navegador. Use sempre o **mesmo navegador**. Se baixou o arquivo, deixe na **mesma pasta**.

| Módulo | O que você aprende |
|---|---|
| 🍱 Docker do zero | Containers, imagens, portas, volumes e primeiros comandos |
| ☸️ Por que Kubernetes? | Pod, Deployment, Service e YAML |
| 🏢 Arquitetura | Control plane, worker node, API Server, etcd, Scheduler, Controller Manager, kubelet e kube-proxy |
| 🌐 Rede | Plugins de rede, DNS interno e Network Policy |
| 💾 DaemonSet e armazenamento | DaemonSet, StorageClass, PVC e PV |
| 📈 Autoscaling | HPA, VPA e Cluster Autoscaler |
| 🚀 Estratégias de deploy | Rolling update, blue-green e canary |
| 🎓 Prova final | 20 perguntas, com nota por assunto e o que revisar |

## Deu problema?

- **Abriu um monte de texto em vez do curso:** clique no arquivo com o botão direito, depois em **Abrir com**, e escolha o navegador.
- **Meu progresso sumiu:** confira se é o mesmo navegador e se o arquivo não mudou de pasta. Janela anônima não salva o progresso.

- **Saiu uma versão nova do curso:** no site, é só recarregar a página. Se você baixou o arquivo, baixe o `index.html` de novo e coloque no lugar do antigo, com o mesmo nome.

## Para quem quiser editar o curso

Os textos e exercícios ficam em `src/`. Depois de mudar algo, rode `node build.mjs` para gerar o `index.html` de novo. Cada envio para a branch `main` publica o site automaticamente.
