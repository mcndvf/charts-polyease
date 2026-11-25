import { SOURCES, PURPOSES, RIGHT_LABELS, checkEntitlement } from "./registry.mjs";

const list = document.querySelector("#sources");
const filter = document.querySelector("#source-filter");
const count = document.querySelector("#source-count");

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function sourceCard(source) {
  const card = element("article", "", "source-card");
  card.append(
    element("h2", source.name),
    element("p", source.market + " · " + source.coverage, "source-market"),
    element("p", source.status + " · 核查于 " + source.reviewedOn, "source-status"),
    element("p", source.access),
  );
  const rights = element("dl", "", "source-rights");
  for (const [purpose, label] of Object.entries(PURPOSES)) {
    const decision = checkEntitlement(source.id, purpose);
    const blocked = purpose === "serverPublic" && !decision.allowed;
    rights.append(element("dt", label), element("dd",
      RIGHT_LABELS[decision.status] + (blocked ? " · 当前拒绝" : ""), decision.status));
  }
  card.append(rights, element("p", source.note));
  const links = element("ul", "", "source-links");
  for (const [label, href] of source.links) {
    const item = document.createElement("li");
    const link = element("a", label);
    link.href = href;
    item.append(link);
    links.append(item);
  }
  card.append(links);
  return card;
}

const cards = SOURCES.map(source => ({
  card: sourceCard(source),
  search: [source.id, source.name, source.market, source.coverage].join(" ").toLowerCase(),
}));

function render() {
  const query = filter.value.trim().toLowerCase();
  const visible = cards.filter(({ search }) => search.includes(query));
  list.replaceChildren(...visible.map(({ card }) => card));
  count.textContent = visible.length ? visible.length + " 个来源" : "无匹配来源";
}

filter.addEventListener("input", render);
render();
