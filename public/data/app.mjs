import {t as uiText,tr as uiFormat,initLocaleUI} from '../i18n/runtime.mjs';
initLocaleUI();
import {translate} from "../i18n/runtime.mjs";
import {matchesSearch,searchQuery} from "../search-match.mjs";
import {localizedAliases} from "../search-aliases.mjs";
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
    element("h2", uiText(source.name)),
    element("p", uiText(source.market) + " · " + uiText(source.coverage), "source-market"),
    element("p", uiText(source.status) + uiText(" · 核查于 ") + source.reviewedOn, "source-status"),
    element("p", uiText(source.access)),
  );
  const rights = element("dl", "", "source-rights");
  for (const [purpose, label] of Object.entries(PURPOSES)) {
    const decision = checkEntitlement(source.id, purpose);
    const blocked = purpose === "serverPublic" && !decision.allowed;
    rights.append(element("dt", uiText(label)), element("dd",
      uiText(RIGHT_LABELS[decision.status]) + (blocked ? uiText(" · 当前拒绝") : ""), decision.status));
  }
  card.append(rights, element("p", uiText(source.note)));
  const links = element("ul", "", "source-links");
  for (const [label, href] of source.links) {
    const item = document.createElement("li");
    const link = element("a", uiText(label));
    link.href = href;
    item.append(link);
    links.append(item);
  }
  card.append(links);
  return card;
}

const cards = SOURCES.map(source => ({
  card: sourceCard(source),
  search: {id:source.id,ticker:source.name,names:[source.name,source.market,source.coverage,uiText(source.market),uiText(source.coverage),translate(source.market,"en"),translate(source.coverage,"en"),...(/加密/.test(source.market)?localizedAliases("crypto"):[]),...(/外汇/.test(source.market)?localizedAliases("forex"):[]),...(/股票/.test(source.market)?localizedAliases("stock"):[])]},
}));

function render() {
  const query = searchQuery(filter.value);
  const visible = cards.filter(({ search }) => matchesSearch(query,search));
  list.replaceChildren(...visible.map(({ card }) => card));
  count.textContent = visible.length ? visible.length + uiText(" 个来源") : uiText("无匹配来源");
}

filter.addEventListener("input", render);
render();
