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
  for (const id of ["nome", "explicacao", "detalhe", "quandoUsar", "pontoAtencao", "lembrete"]) {
    get(id).textContent = ficha[id];
  }
  get("exemplo").textContent = ficha.exemplo ?? ficha.contexto;
  if (ficha.trecho) {
    get("trecho").textContent = ficha.trecho;
    get("exemplo-codigo").hidden = false;
  }
  if (ficha.aplicacao && ficha.validacao) {
    for (const id of ["contexto", "aplicacao", "validacao"]) get(id).textContent = ficha[id];
    get("situacao").hidden = false;
  }
  if (item.ring === "Cautela") get("rotulo-uso").textContent = "Quando observar?";
  get("metadados").textContent = `${item.quadrant} · ${item.ring} · Volume 35`;
  get("fontes").append(sourceLink("VER NO PDF OFICIAL ↗", official.href));
  if (ficha.fonteComplementar) get("fontes").append(sourceLink(...ficha.fonteComplementar));
  for (const [titulo, descricao] of ficha.fluxo) {
    const etapa = document.createElement("li");
    const rotulo = document.createElement("strong");
    const texto = document.createElement("span");
    rotulo.textContent = titulo;
    texto.textContent = descricao;
    etapa.append(rotulo, texto);
    get("fluxo").append(etapa);
  }
  get("estado").hidden = true;
  get("ficha").hidden = false;
}

showFicha().catch(() => {
  get("estado").textContent = "Não foi possível carregar a ficha. Atualize a página ou volte ao catálogo.";
});
