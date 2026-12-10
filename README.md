# RadarTech

Painel independente para acompanhar o Thoughtworks Technology Radar. Inclui os volumes 34 e 35, com 118 e 117 itens, respectivamente. As duas edições têm como fonte os PDFs oficiais em português.

## Abrir o painel

Execute na raiz do projeto com Python 3.10 ou superior.

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory web
```

Abra [o painel local](http://127.0.0.1:8000). Use os filtros para explorar cada edição e a seção de mudanças para inspecionar os eventos ou baixar o relatório mais recente.

## Atualizar a coleta

Instale o Poppler para ter o comando `pdftotext` disponível. No Ubuntu, o pacote é `poppler-utils`.

```bash
python3 radar.py
```

O coletor consulta a página brasileira e o arquivo oficial. Ele importa os volumes em português que faltam a partir do primeiro volume do histórico e avisa se alguma lacuna persistir. O índice do PDF precisa concordar com os artigos em número, anel e quadrante. Quando as páginas oficiais do mesmo volume estão disponíveis, a coleta também confere itens, títulos e classificações no HTML. Uma divergência interrompe a publicação. Uma página indisponível ou de outro volume gera um aviso, desde que o PDF passe na validação.

O histórico versionado está em `data/volume-*.json`. O painel e o relatório são gerados a partir desses arquivos. A comparação exige volumes consecutivos e usa a última aparição registrada para identificar retornos. A identidade usa os nomes normalizados e os aliases registrados em `radar.py`.

Para reconstruir os dados do site a partir do histórico local, execute `python3 radar.py --rebuild`. Esse comando dispensa Poppler e internet.

Para reimportar o PDF local ou carregar um PDF baixado manualmente, informe sua URL oficial para que os links do painel apontem para as páginas corretas.

```bash
python3 radar.py --pdf radar.pdf --source "$URL_OFICIAL_DO_PDF"
```

Defina `URL_OFICIAL_DO_PDF` com o endereço HTTPS da edição. Em um ambiente sem internet, acrescente `--offline` para importar usando a validação do PDF. As fichas interativas existentes são conteúdo editorial do volume 35.

## Resumo por IA

Configure `RADAR_AI_URL` com a URL completa de um endpoint compatível com Chat Completions, `RADAR_AI_MODEL` com o modelo e `RADAR_AI_KEY` se o provedor exigir uma chave. Execute a coleta no mesmo ambiente. A IA recebe os eventos e suas fontes, e as classificações registradas vêm dos PDFs oficiais. O catálogo existente e o cache opcional em SQLite permitem reutilizar um resumo enquanto os eventos correspondentes permanecerem iguais.

## Atualização semanal no GitHub Actions

O workflow **Atualizar Radar** roda toda segunda-feira às 11h17 UTC, 8h17 em São Paulo, pela branch padrão do repositório. Também pode ser iniciado em **Actions → Atualizar Radar → Run workflow**. A rotina executa os testes, instala o Poppler e roda o coletor. Quando a coleta gera mudanças, o workflow envia os volumes novos e os arquivos `web/radar.json` e `web/relatorio.md` para a branch `automacao/atualizar-radar`. Ele abre um PR para a branch padrão ou atualiza o PR aberto dessa branch. Sem mudanças, a execução termina sem abrir um PR.

Em repositórios públicos, o GitHub pode desativar o agendamento após 60 dias sem atividade. Nesse caso, reative o workflow em **Actions**. Um repositório privado conectado ao Render também pode servir o painel por um link público. [Regras do agendamento](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)

A criação do PR depende da opção **Allow GitHub Actions to create and approve pull requests** nas configurações do repositório. Se o GitHub mostrar **Approve workflows to run** no PR, alguém com acesso de escrita precisa autorizar a execução da suíte. A versão publicada é atualizada após o merge. Se o Render estiver ligado à branch padrão com deploy automático, o merge também dispara o deploy.

## Publicar na web

Execute `python3 build.py` para gerar os arquivos estáticos em `dist/`. A configuração do Sites usa esse diretório. Após atualizar o Radar, execute o build e publique uma nova versão para que o painel online receba os dados novos. O PDF de origem, o banco SQLite e as credenciais ficam fora do pacote de hospedagem.

O catálogo permite exportar a seleção atual em CSV. O endereço da página acompanha o volume e os filtros, o que permite compartilhar a mesma visualização com pessoas que já têm acesso ao painel.

### Render

O arquivo `render.yaml` configura o RadarTech como **Static Site**. Conecte o repositório GitHub do projeto no Render por **New → Blueprint** e selecione a branch que contém o arquivo. Para configurar pelo formulário **New → Static Site**, use `true` em **Build Command** e `web` em **Publish Directory**.

O Render disponibiliza o painel em um endereço público `onrender.com`. O site estático é servido por CDN e dispensa pings de manutenção do cron-job.org. Para uma atualização manual, execute `python3 radar.py` num ambiente com acesso às fontes e publique os arquivos de dados e os artefatos gerados na branch conectada.

- [Configuração de Static Sites](https://render.com/docs/static-sites)
- [Configuração por Blueprint](https://render.com/docs/blueprint-spec)

## 👨‍💻 Autor

```
Renato Pinheiro Destro
renato.destro@gmail.com
Auxiliar de Escritório / Prefeitura Municipal de Botucatu/SP
```
