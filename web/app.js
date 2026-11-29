"use strict";

const byId = id => document.getElementById(id);
const rings = [
  ["Adote", "◎", "Considere adotar."],
  ["Experimente", "◇", "Teste em um projeto adequado."],
  ["Avalie", "◉", "Explore a relevância para seu contexto."],
  ["Cautela", "△", "Avalie os riscos com cuidado."],
];
const quadrants = ["Técnicas", "Plataformas", "Ferramentas", "Linguagens e Frameworks"];
const normalize = value => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
let data;
let limit = 9;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function option(select, value, label = value) {
  const node = new Option(label, value);
  select.append(node);
}

function officialLink(text, url, className) {
  const node = element("a", text, className);
  const link = new URL(url);
  if (link.protocol === "https:" && link.hostname === "www.thoughtworks.com") {
    node.href = link.href;
    node.target = "_blank";
    node.rel = "noopener noreferrer";
  }
  return node;
}

function selected() {
  return data.editions.find(edition => edition.volume === Number(byId("edition").value));
}

function filteredItems() {
  const search = normalize(byId("search").value.trim());
  const quadrant = byId("quadrant").value;
  const ring = byId("ring").value;
  return selected().items.filter(item => (!quadrant || item.quadrant === quadrant) &&
    (!ring || item.ring === ring) && normalize(item.name).includes(search));
}

const queryFields = {edition: "volume", search: "busca", quadrant: "quadrante", ring: "anel", "event-filter": "mudanca"};

function updateAddress() {
  const url = new URL(location.href);
  for (const [id, key] of Object.entries(queryFields)) {
    const value = byId(id).value;
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history.replaceState(null, "", url);
}

function resetFilters() {
  for (const id of ["search", "quadrant", "ring"]) byId(id).value = "";
}

function exportCatalog() {
  const csvCell = value => {
    const text = String(value);
    const safe = /^[=+@-]|^[\t\r]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const volume = selected().volume;
  const rows = [["Volume", "Tecnologia", "Quadrante", "Anel", "Fonte"],
    ...filteredItems().map(item => [volume, item.name, item.quadrant, item.ring, item.url])];
  const csv = rows.map(row => row.map(csvCell).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], {type: "text/csv;charset=utf-8"}));
  const link = element("a");
  link.href = url;
  link.download = `radartech-volume-${volume}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function catalogLink(item) {
  const ficha = selected().volume === 35 && fichas.find(ficha => ficha.nome === item.name);
  if (!ficha) return officialLink("", item.url, "tech-card");

  const card = element("a", "", "tech-card has-ficha");
  const url = new URL("assunto.html", location.href);
  url.searchParams.set("ficha", ficha.slug);
  for (const id of ["search", "quadrant", "ring", "event-filter"]) {
    const value = byId(id).value;
    if (value) url.searchParams.set(queryFields[id], value);
  }
  card.href = url.href;
  return card;
}

function renderCatalog() {
  const filtered = filteredItems();
  byId("clear").hidden = !["search", "quadrant", "ring"].some(id => byId(id).value);
  byId("export").disabled = !filtered.length;
  byId("results").textContent = filtered.length ? `Exibindo ${Math.min(limit, filtered.length)} de ${filtered.length} itens` : "Nenhuma tecnologia encontrada.";
  byId("catalog").replaceChildren(...filtered.slice(0, limit).map(item => {
    const card = catalogLink(item);
    card.append(element("span", item.ring, "tag"), element("h3", item.name), element("p", item.quadrant));
    if (card.classList.contains("has-ficha")) card.append(element("span", "Abrir ficha", "ficha-link-label"));
    return card;
  }));
  byId("more").hidden = limit >= filtered.length;
}

function renderEdition() {
  const edition = selected();
  const label = byId("hero-edition");
  label.textContent = `Volume ${edition.volume} · ${edition.date}`;
  label.hidden = false;
  byId("rings").replaceChildren(...rings.map(([ring, icon, description]) => {
    const card = element("button", "", "ring-card");
    card.type = "button";
    const symbol = element("span", icon, "ring-icon");
    symbol.setAttribute("aria-hidden", "true");
    const count = edition.items.filter(item => item.ring === ring).length;
    card.append(symbol, element("strong", `${ring} · ${count}`), element("p", description));
    card.addEventListener("click", () => {
      byId("ring").value = ring;
      byId("search").value = "";
      byId("quadrant").value = "";
      limit = 9;
      renderCatalog();
      updateAddress();
      byId("tecnologias").scrollIntoView();
      byId("ring").focus({preventScroll: true});
    });
    return card;
  }));
  byId("metrics").replaceChildren(...[
    [edition.items.length, "Itens catalogados"], [quadrants.length, "Quadrantes"],
    [rings.length, "Anéis de recomendação"], [edition.volume, edition.date],
  ].map(([value, label]) => {
    const metric = element("div", "", "metric");
    metric.append(element("strong", String(value)), element("span", label));
    return metric;
  }));
  renderChanges(true);
  renderCatalog();
}

function renderChanges(resetFilter = false) {
  const edition = selected();
  const report = data.reports[edition.volume];
  const filter = byId("event-filter");
  if (resetFilter) {
    filter.replaceChildren(new Option("Todos os tipos", ""));
    for (const type of new Set(report.events.map(event => event.type))) option(filter, type);
    filter.parentElement.hidden = !report.events.length;
  }
  const changes = byId("changes");
  changes.replaceChildren();
  const download = document.querySelector("#mudancas [download]");
  download.hidden = edition.volume !== data.editions.at(-1).volume;
  if (report.summary) changes.append(element("h3", "Resumo por IA"), element("p", report.summary, "summary"));
  if (!report.comparable || !report.events.length) {
    changes.append(element("p", report.comparable ? "Nenhuma mudança de classificação ou presença nesta edição." :
      "O volume anterior precisa ser importado para comparar as edições.", "message"));
  }
  const visible = report.events.filter(item => !filter.value || item.type === filter.value);
  byId("change-count").textContent = report.events.length ?
    `${visible.length} de ${report.events.length} eventos` : "";
  for (const event of visible) {
    const row = element("div", "", "change-row");
    const detail = element("div");
    detail.append(officialLink(event.name, event.url));
    if (event.before) detail.append(element("div", `${event.before} → ${event.after}`, "change-detail"));
    if (event.previousVolume) detail.append(element("div", `Referência anterior · Volume ${event.previousVolume}`, "change-detail"));
    row.append(element("div", event.type, "change-type"), detail);
    changes.append(row);
  }
}

async function start() {
  const response = await fetch("radar.json", {cache: "no-cache"});
  if (!response.ok) throw new Error("Dados indisponíveis");
  data = await response.json();
  for (const edition of [...data.editions].reverse()) {
    option(byId("edition"), edition.volume, `Volume ${edition.volume} · ${edition.date}`);
  }
  for (const quadrant of quadrants) option(byId("quadrant"), quadrant);
  for (const [ring] of rings) option(byId("ring"), ring);
  const params = new URLSearchParams(location.search);
  for (const [id, key] of Object.entries(queryFields)) {
    const control = byId(id);
    const value = params.get(key);
    if (value && (!control.options || [...control.options].some(option => option.value === value))) {
      control.value = value;
    }
  }
  byId("edition").disabled = false;
  byId("edition").addEventListener("change", () => { limit = 9; renderEdition(); updateAddress(); });
  for (const id of ["search", "quadrant", "ring"]) {
    byId(id).addEventListener("input", () => { limit = 9; renderCatalog(); updateAddress(); });
  }
  byId("more").addEventListener("click", () => {
    const previousLimit = limit;
    limit += 9;
    renderCatalog();
    byId("catalog").children[previousLimit]?.focus();
  });
  byId("clear").addEventListener("click", () => {
    resetFilters();
    limit = 9;
    renderCatalog();
    updateAddress();
    byId("search").focus();
  });
  byId("export").addEventListener("click", exportCatalog);
  const filter = byId("event-filter");
  filter.addEventListener("change", () => { renderChanges(); renderCatalog(); updateAddress(); });
  renderEdition();
  if ([...filter.options].some(option => option.value === params.get("mudanca"))) {
    filter.value = params.get("mudanca");
    renderChanges();
    renderCatalog();
  }
  byId("load-status").hidden = true;
}

start().catch(() => {
  byId("load-status").textContent = "Não foi possível carregar os dados do Radar. Atualize a página para tentar novamente.";
});
