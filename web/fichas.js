"use strict";

const fichas = [
  {
    slug: "testes-de-mutacao",
    nome: "Testes de mutação",
    explicacao: "Faça uma pequena alteração proposital no código e rode os testes. Se todos continuarem passando, talvez falte um teste que verifique o comportamento alterado.",
    detalhe: "Cada alteração artificial é chamada de mutação. Uma mutação que sobrevive merece investigação: ela pode expor uma lacuna nos testes ou produzir um comportamento equivalente ao original.",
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
    detalhe: "Em um workshop, compare o fluxo real com o processo que a equipe imagina seguir. Medir o tempo de espera de cada etapa ajuda a escolher qual gargalo investigar primeiro.",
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
    detalhe: "O Workflow coordena o processo e recupera o progresso pelo histórico. As Activities fazem operações externas, como reservar um item. Projete essas operações para que uma nova tentativa não duplique o efeito.",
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
    detalhe: "Guardar o arquivo mise.toml junto do código torna explícitas as versões esperadas. Cada pessoa usa o mise para instalar as ferramentas declaradas, e o pipeline pode usar a mesma configuração.",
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
    detalhe: "Um sinal fornece uma função para ler o estado e outra para alterá-lo. Quando uma expressão reativa lê o sinal, o SolidJS registra essa dependência para atualizá-la quando o valor mudar.",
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
