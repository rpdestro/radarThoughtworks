"use strict";

const get = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const back = new URL("./", location.href);
back.searchParams.set("volume", "35");
for (const key of ["busca", "quadrante", "anel", "mudanca"]) {
  if (params.has(key)) back.searchParams.set(key, params.get(key));
}
back.hash = "tecnologias";
get("voltar").href = back.href;

function sourceLink(label, url) {
  const link = document.createElement("a");
  link.textContent = label;
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.className = "button small outline";
  return link;
}

async function showFicha() {
  const ficha = fichas.find(item => item.slug === params.get("ficha"));
  if (!ficha) {
    get("estado").textContent = "Ficha não encontrada. Volte ao catálogo para selecionar um assunto.";
    return;
  }

  const response = await fetch("radar.json");
  if (!response.ok) throw new Error("Catálogo indisponível");
  const {editions} = await response.json();
  const item = editions.find(edition => edition.volume === 35)?.items.find(item => item.name === ficha.nome);
  if (!item) throw new Error("Fonte do assunto indisponível");
  const official = new URL(item.url);
  if (official.origin !== "https://www.thoughtworks.com" || !official.pathname.endsWith(".pdf")) {
    throw new Error("Endereço inválido para o PDF oficial");
  }

  document.title = `${ficha.nome} | RadarTech`;
  for (const id of ["nome", "explicacao", "detalhe", "exemplo", "trecho", "contexto", "aplicacao", "validacao", "pergunta"]) {
    get(id).textContent = ficha[id];
  }
  get("metadados").textContent = `${item.quadrant} · ${item.ring} · Volume 35`;
  get("fontes").append(sourceLink("VER NO PDF OFICIAL ↗", official.href));
  if (ficha.fonteComplementar) get("fontes").append(sourceLink(...ficha.fonteComplementar));
  const options = ficha.alternativas.map(([label, feedback], index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ficha-opcao";
    button.textContent = label;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      for (const option of options) option.setAttribute("aria-pressed", String(option === button));
      const correct = index === ficha.correta;
      get("feedback").textContent = `${correct ? "Acertou!" : "Tente outra opção."} ${feedback}`;
    });
    return button;
  });
  get("alternativas").replaceChildren(...options);
  get("estado").hidden = true;
  get("ficha").hidden = false;
}

showFicha().catch(() => {
  get("estado").textContent = "Não foi possível carregar a ficha. Atualize a página ou volte ao catálogo.";
});
