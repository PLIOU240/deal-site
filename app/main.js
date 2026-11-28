// DealHound: a deal finder on hash routes. The deals live in data.js, so the
// site needs no network to show them; each deal links out to its store.
//
//   #/            all deals, with search, category / store / discount filters
//                 and sorting by % off, $ saved or lowest price
//   #/top         the 10 biggest discounts
//   #/about       how each price was checked
//   #/deal/<id>   one deal, with its verdict and similar deals
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { dealsPage, dealPage, topPage, aboutPage, missing } from "./views.js";

const app = document.getElementById("app");

// Filter state lives in memory only: the board always opens on the full list.
const state = { q: "", cat: "", store: "", minOff: 0, sort: "pct" };

function render() {
  window.__shotReady = false;
  const hash = location.hash || "#/";
  const match = hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | DealHound`;
    app.innerHTML = found ? dealPage(found) : missing();
  } else if (hash.startsWith("#/top")) {
    document.title = "Top 10 biggest discounts | DealHound";
    app.innerHTML = topPage();
  } else if (hash.startsWith("#/about")) {
    document.title = "How we check a deal | DealHound";
    app.innerHTML = aboutPage();
  } else {
    document.title = "DealHound — Black Friday 2026 Deal Finder";
    app.innerHTML = dealsPage(state);
    // Wire the filters: every change re-renders the list in place, keeping
    // the filter values the reader just picked.
    const q = app.querySelector("#f-q");
    const cat = app.querySelector("#f-cat");
    const store = app.querySelector("#f-store");
    const off = app.querySelector("#f-off");
    const sort = app.querySelector("#f-sort");
    q.addEventListener("input", () => {
      state.q = q.value;
      render();
      const again = app.querySelector("#f-q");
      again.focus();
      again.setSelectionRange(again.value.length, again.value.length);
    });
    cat.addEventListener("change", () => { state.cat = cat.value; render(); });
    store.addEventListener("change", () => { state.store = store.value; render(); });
    off.addEventListener("change", () => { state.minOff = Number(off.value); render(); });
    sort.addEventListener("change", () => { state.sort = sort.value; render(); });
    const clear = app.querySelector("#f-clear");
    if (clear) clear.addEventListener("click", () => { state.q = ""; state.cat = ""; state.store = ""; state.minOff = 0; state.sort = "pct"; render(); });
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
