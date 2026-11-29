"use strict";

const fichas = [
  {
    slug: "testes-de-mutacao",
    nome: "Testes de mutação",
    explicacao: "Faça uma pequena alteração proposital no código e rode os testes. Se todos continuarem passando, talvez falte um teste que verifique o comportamento alterado.",
    detalhe: "Um teste de mutação troca um operador, inverte uma condição ou modifica um valor e executa a suíte de testes. Quando um teste falha, ele detectou aquela mudança. Se todos passam, examine as asserções e os dados usados. Em alguns casos, a mudança é equivalente ao comportamento original e nenhum teste conseguiria distinguir as versões.",
    contexto: "Uma loja virtual vai alterar as regras de frete antes de uma campanha. A suíte existente passa, mas a equipe quer saber se os testes detectariam um erro nos limites das faixas de preço.",
    aplicacao: "A equipe roda testes de mutação apenas no módulo de frete para começar. Uma alteração na comparação do valor mínimo sobrevive. A equipe adiciona casos imediatamente abaixo, exatamente no limite e imediatamente acima, verificando o valor do frete em cada um.",
    validacao: "Rode a suíte no código original e na versão alterada. O caso no limite deve passar no original e falhar com a mutação. Observe também quanto tempo essa análise acrescenta ao pipeline antes de ampliar o escopo.",
    exemplo: "Uma loja oferece frete grátis a partir de R$ 100. Os testes atuais cobrem compras de R$ 80 e R$ 120. Para avaliar esses testes, troque temporariamente a regra do frete.",
    trecho: "Regra original: total >= 100\nRegra mutada:   total > 100",
    pergunta: "Qual pedido revela a diferença entre as duas regras?",
    alternativas: [
      ["R$ 99", "As duas regras cobram frete em uma compra de R$ 99."],
      ["R$ 100", "A regra original dá frete grátis em R$ 100 e a mutação cobra frete."],
      ["R$ 101", "As duas regras dão frete grátis em uma compra de R$ 101."],
    ],
    correta: 1,
  },
  {
    slug: "caminho-para-producao",
    nome: "Mapeamento do caminho para produção",
    explicacao: "Desenhe com a equipe o caminho que uma mudança percorre até chegar aos usuários. Registre onde existe trabalho, onde existe espera e onde uma etapa costuma voltar para correção.",
    detalhe: "Use uma mudança recente como ponto de partida e reconstitua o trajeto com pessoas de desenvolvimento, revisão e operação. Separe tempo de execução de tempo em fila. Registre quem recebe cada etapa, o que provoca retrabalho e como a equipe confirma em produção que a mudança funcionou.",
    contexto: "Uma equipe de aplicativo bancário leva dias para publicar pequenas correções. Há pressão para escrever código mais rápido, mas ninguém mediu quanto tempo as correções passam esperando revisão e homologação.",
    aplicacao: "Em um workshop, a equipe usa registros de três correções recentes para mapear criação, revisão, testes, aprovação e deploy. O mapa revela que a maior espera ocorre antes da homologação. A equipe testa uma faixa diária de homologação para correções de baixo risco, mantendo as verificações exigidas.",
    validacao: "Compare a espera pela homologação e o tempo total de entrega em mudanças de porte semelhante. Acompanhe também o retrabalho e as falhas em produção para verificar se a fila encurtou sem prejudicar a qualidade.",
    exemplo: "Uma equipe publica um ajuste pequeno. A implementação leva 25 minutos, os testes levam 10 minutos e o ajuste espera 4 horas por revisão.",
    trecho: "Implementação (25 min) → Fila de revisão (4 h) → Testes (10 min) → Deploy",
    pergunta: "Onde você investigaria primeiro para reduzir o tempo total?",
    alternativas: [
      ["Na fila de revisão", "A espera por revisão ocupa a maior parte do percurso. Investigue o que faz os ajustes se acumularem nessa fila."],
      ["Nos testes automatizados", "Os testes podem valer uma revisão, mas levam apenas 10 minutos neste fluxo."],
      ["No tempo de implementação", "A implementação leva 25 minutos. Mesmo reduzindo esse tempo pela metade, a fila de 4 horas continuaria dominando."],
    ],
    correta: 0,
  },
  {
    slug: "temporal",
    nome: "Temporal",
    explicacao: "Temporal é uma plataforma para executar processos em várias etapas que precisam continuar mesmo quando uma máquina reinicia ou um serviço fica temporariamente indisponível.",
    detalhe: "O Workflow declara a ordem das etapas. A plataforma registra resultados, temporizadores e outros eventos no histórico para reconstruir o progresso após uma interrupção. Uma Activity que chama um serviço externo pode ser executada mais de uma vez conforme a política de novas tentativas. Use uma chave estável para que o serviço externo reconheça tentativas repetidas da mesma operação.",
    contexto: "Uma plataforma de comércio eletrônico precisa confirmar um pedido, reservar estoque e emitir uma etiqueta em serviços diferentes. Se a transportadora ficar indisponível por alguns minutos, o consumidor ainda precisa ver o andamento do mesmo pedido.",
    aplicacao: "A equipe modela um Workflow por pedido e uma Activity para cada operação externa. A emissão da etiqueta usa o identificador do pedido como parte da chave de idempotência, se o serviço da transportadora oferecer esse recurso. A equipe define um limite para as novas tentativas e encaminha falhas persistentes para análise.",
    validacao: "Num ambiente de teste, simule indisponibilidade da transportadora e reinicie o worker. Confirme que o pedido avança quando o serviço volta, que as operações já registradas preservam seus resultados e que a emissão repetida não cria uma segunda etiqueta.",
    exemplo: "Em uma loja, o fluxo registra o pedido, reserva estoque e envia uma confirmação. A reserva já foi registrada no histórico quando o serviço de e-mail fica indisponível. A atividade de e-mail permite novas tentativas.",
    trecho: "Pedido registrado ✓ → Estoque reservado ✓ → E-mail temporariamente indisponível",
    pergunta: "Qual é a próxima ação esperada nesse cenário?",
    alternativas: [
      ["Criar outro pedido", "O pedido já existe. Criar outro duplicaria uma etapa concluída."],
      ["Reservar estoque outra vez", "O resultado da reserva foi registrado e pode ser reutilizado na retomada."],
      ["Tentar novamente o envio, conforme a política configurada", "A atividade de envio pode ser repetida conforme sua política. Use um identificador de envio para evitar mensagens duplicadas se uma tentativa anterior tiver sido processada."],
    ],
    correta: 2,
    fonteComplementar: ["Documentação do Temporal", "https://docs.temporal.io/activities"],
  },
  {
    slug: "mise",
    nome: "mise",
    explicacao: "O mise reúne a configuração das ferramentas de desenvolvimento de um projeto. O repositório pode declarar versões de runtimes, variáveis de ambiente e tarefas comuns.",
    detalhe: "O mise lê a configuração de ferramentas associada ao projeto. Uma equipe pode declarar as versões no mise.toml, instalar o que está declarado e executar seus comandos com o ambiente do projeto. Se a compatibilidade exige uma versão idêntica em todos os lugares, fixe a versão completa em vez de declarar apenas a versão principal.",
    contexto: "Uma empresa mantém um painel novo e um sistema legado. Cada um usa uma versão diferente do Node.js. Parte da equipe alterna entre os repositórios e alguns builds falham quando ficam com a versão do projeto anterior.",
    aplicacao: "A equipe adiciona um mise.toml em cada repositório com a versão prevista para aquele projeto. No primeiro acesso, a pessoa instala as ferramentas declaradas com mise install. O pipeline também instala a partir do arquivo e usa mise exec para rodar o build com o ambiente do projeto.",
    validacao: "Em um ambiente limpo, compare a saída de mise exec -- node --version em cada repositório com o valor usado no pipeline. Confirme que os dois projetos continuam compilando ao alternar entre eles sem trocar a versão global manualmente.",
    exemplo: "Dois projetos precisam de versões diferentes do Node.js. A equipe declara a versão esperada em cada repositório. No projeto de catálogo, o arquivo pode ser assim:",
    trecho: '[tools]\nnode = "22"',
    pergunta: "Qual opção ajuda a manter a versão do Node alinhada entre a equipe e o pipeline?",
    alternativas: [
      ["Combinar a versão por mensagem e instalar manualmente", "Uma mensagem pode ajudar no primeiro dia, mas a versão pode mudar sem que todas as pessoas percebam."],
      ["Versionar o mise.toml e usar essa configuração também no pipeline", "Assim, a configuração acompanha o código e pode ser aplicada nos ambientes da equipe e no pipeline."],
      ["Usar sempre a versão global mais recente em qualquer projeto", "Projetos podem ter restrições diferentes. Uma versão global não expressa o que cada repositório espera."],
    ],
    correta: 1,
    fonteComplementar: ["Documentação do mise", "https://mise.jdx.dev/lang/node.html"],
  },
  {
    slug: "solidjs",
    nome: "SolidJS",
    explicacao: "SolidJS é uma biblioteca JavaScript para interfaces. Com reatividade granular, uma mudança de estado atualiza as partes da tela que dependem daquele valor.",
    detalhe: "Um sinal fornece uma função de leitura e outra de escrita. Quando uma expressão reativa lê o sinal, o SolidJS registra a dependência. Para dados derivados, como a quantidade de pedidos em atraso, mantenha o cálculo ligado ao estado que realmente determina aquele valor. Assim é possível separar atualizações frequentes das partes estáveis da interface.",
    contexto: "O setor de operações de uma empresa de entregas usa um painel que recebe mudanças frequentes no status dos pedidos. A tela mostra contadores por fila, filtros e um mapa. As pessoas precisam conseguir trabalhar nos filtros enquanto chegam novas atualizações.",
    aplicacao: "A equipe faz um protótipo alimentado por eventos simulados. Um sinal de status por fila alimenta o contador correspondente. O filtro e a seleção do mapa têm estado separado. Quando a fila de entregas atrasadas aumenta, o protótipo atualiza o contador dependente sem redefinir o filtro ou a seleção.",
    validacao: "Reproduza uma sequência de eventos enquanto alguém filtra a lista. Verifique se os contadores refletem os dados e se foco, filtros e seleção continuam funcionando. Compare o desempenho em um dispositivo representativo antes de decidir pela adoção.",
    exemplo: "Em uma mesa de votação, o título é fixo. O placar lê um sinal que começa em zero. Cada clique no botão soma um voto.",
    trecho: `import { createSignal } from "solid-js";

export default function Votacao() {
  const [votos, setVotos] = createSignal(0);

  return (
    <section>
      <h2>Votação da equipe</h2>
      <p>Votos: {votos()}</p>
      <button onClick={() => setVotos(n => n + 1)}>Votar</button>
    </section>
  );
}`,
    pergunta: "Qual conteúdo depende do sinal e muda ao votar?",
    alternativas: [
      ["O placar de votos", "O placar chama votos() e depende desse valor. Ele pode atualizar enquanto o título permanece igual."],
      ["O título da votação", "O título é texto fixo e não lê o sinal."],
      ["O texto do botão", "Clicar no botão altera o estado, mas o rótulo Votar é fixo."],
    ],
    correta: 0,
    fonteComplementar: ["Documentação do SolidJS", "https://docs.solidjs.com/reference/solid-js/reactivity/create-signal/"],
  },
];
