# RadarTech

Painel independente para acompanhar o Thoughtworks Technology Radar. Inclui os volumes 34 e 35, com 118 e 117 itens, respectivamente. A edição 34 foi inicializada a partir do índice do PDF oficial. A edição 35 foi extraída e validada com o PDF local em português.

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

O coletor consulta a página brasileira e o arquivo oficial, localiza os dois PDFs mais recentes em português e valida cada edição contra seu índice antes de importar. O SQLite guarda uma observação por volume e o painel consome o JSON exportado. A comparação exige volumes consecutivos. Os eventos de retorno usam a última aparição registrada e a classificação de um item ausente só pode ser consultada na edição em que ele apareceu. A identidade usa os nomes normalizados e os aliases registrados em `radar.py`.

Para reimportar o PDF local ou carregar um PDF baixado manualmente, informe sua URL oficial para que os links do painel apontem para as páginas corretas.

```bash
python3 radar.py --pdf tr_technology_radar_vol_35_pt.pdf \
  --source https://www.thoughtworks.com/content/dam/thoughtworks/documents/radar/2026/11/tr_technology_radar_vol_35_pt.pdf
```

## Resumo por IA

Configure `RADAR_AI_URL` com a URL completa de um endpoint compatível com Chat Completions, `RADAR_AI_MODEL` com o modelo e `RADAR_AI_KEY` se o provedor exigir uma chave. Execute a coleta no mesmo ambiente. A IA recebe os eventos e suas fontes, e as classificações registradas vêm dos PDFs oficiais. O SQLite reutiliza o resumo enquanto a lista de eventos da edição permanecer igual.

## Atualização semanal no GitHub Actions

O workflow **Atualizar Radar** roda toda segunda-feira às 11h17 UTC, 8h17 em São Paulo, pela branch padrão do repositório. Também pode ser iniciado em **Actions → Atualizar Radar → Run workflow**. A rotina restaura o histórico do catálogo publicado, instala o Poppler e executa o coletor. Quando a coleta termina com sucesso, o workflow envia um commit apenas se `web/radar.json` ou `web/relatorio.md` mudar.

Em repositórios públicos, o GitHub pode desativar o agendamento após 60 dias sem atividade. Nesse caso, reative o workflow em **Actions**. Um repositório privado conectado ao Render também pode servir o painel por um link público. [Regras do agendamento](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)

As regras da branch padrão precisam aceitar o push do GitHub Actions. Uma falha de coleta ou um conflito de push encerra a execução e preserva a versão publicada. Se o Render estiver ligado à mesma branch com deploy automático a cada commit, o site pode acompanhar essas atualizações.

## Publicar na web

Execute `python3 build.py` para gerar os arquivos estáticos em `dist/`. A configuração do Sites usa esse diretório. Após atualizar o Radar, execute o build e publique uma nova versão para que o painel online receba os dados novos. O PDF de origem, o banco SQLite e as credenciais ficam fora do pacote de hospedagem.

O catálogo permite exportar a seleção atual em CSV. O endereço da página acompanha o volume e os filtros, o que permite compartilhar a mesma visualização com pessoas que já têm acesso ao painel.

### Render

O arquivo `render.yaml` configura o RadarTech como **Static Site**. Conecte o repositório GitHub do projeto no Render por **New → Blueprint** e selecione a branch que contém o arquivo. Para configurar pelo formulário **New → Static Site**, use `true` em **Build Command** e `web` em **Publish Directory**.

O Render disponibiliza o painel em um endereço público `onrender.com`. O site estático é servido por CDN e dispensa pings de manutenção do cron-job.org. A coleta do Radar é uma tarefa separada. Execute `python3 radar.py` num ambiente com acesso às fontes e publique as alterações em `web/radar.json` e `web/relatorio.md` na branch conectada para atualizar o painel.

- [Configuração de Static Sites](https://render.com/docs/static-sites)
- [Configuração por Blueprint](https://render.com/docs/blueprint-spec)

## 👨‍💻 Autor

```
Renato Pinheiro Destro
renato.destro@gmail.com
Auxiliar de Escritório / Prefeitura Municipal de Botucatu/SP
```
