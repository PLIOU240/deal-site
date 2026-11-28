// DealHound's views: every page is built from the deals in data.js, so the
// numbers on screen are always the numbers in the data — nothing is typed
// twice. Prices are formatted as dollars; the verdict answers the brief's
// question directly: is this really a deal?

import { deals, categories, stores, CHECKED_NOTE } from "./data.js";

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export function pctOff(d) {
  return (d.was - d.price) / d.was;
}

export function saved(d) {
  return d.was - d.price;
}

// The "is it really a deal" signal. A discount alone is not proof, so the
// verdict is honest about weak ones too: a deal under 15% off is flagged as
// a small discount instead of being dressed up as a bargain.
export function verdict(d) {
  const p = pctOff(d);
  if (p >= 0.5) return { label: "🔥 Real deal", cls: "verdict-hot", note: "Half price or better — the deepest cuts of the sale." };
  if (p >= 0.3) return { label: "✅ Worth it", cls: "verdict-good", note: "A solid 30%+ cut on a product that rarely drops this far." };
  if (p >= 0.15) return { label: "🟡 Okay discount", cls: "verdict-ok", note: "A genuine saving, but not the standout price of the sale." };
  return { label: "⚠️ Small discount", cls: "verdict-weak", note: "Real, but small — buy it for the product, not the deal." };
}

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function dealCard(d) {
  const v = verdict(d);
  const p = Math.round(pctOff(d) * 100);
  return `<article class="card">
    <div class="card-top"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.category)}</span></div>
    <h3><a href="#/deal/${d.id}">${esc(d.title)}</a></h3>
    <p class="blurb">${esc(d.blurb)}</p>
    <div class="price-row"><span class="price">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="off">−${p}%</span></div>
    <div class="bar"><span style="width:${p}%"></span></div>
    <div class="save-line">You save ${money(saved(d))}</div>
    <div class="verdict ${v.cls}">${v.label}</div>
    <a class="buy" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
  </article>`;
}

export function dealsPage(state) {
  const q = (state.q || "").toLowerCase();
  let list = deals.filter((d) => {
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (state.minOff && pctOff(d) * 100 < state.minOff) return false;
    if (q && !(d.title + " " + d.category + " " + d.store).toLowerCase().includes(q)) return false;
    return true;
  });
  const sort = state.sort || "pct";
  list = [...list].sort((a, b) =>
    sort === "saved" ? saved(b) - saved(a) : sort === "price" ? a.price - b.price : pctOff(b) - pctOff(a),
  );
  const totalSaved = deals.reduce((s, d) => s + saved(d), 0);
  const avgOff = Math.round((deals.reduce((s, d) => s + pctOff(d), 0) / deals.length) * 100);
  const hot = deals.filter((d) => pctOff(d) >= 0.5).length;
  const catOpts = ['<option value="">All categories</option>'].concat(categories.map((c) => `<option ${state.cat === c ? "selected" : ""}>${esc(c)}</option>`)).join("");
  const storeOpts = ['<option value="">All stores</option>'].concat(stores.map((s) => `<option ${state.store === s ? "selected" : ""}>${esc(s)}</option>`)).join("");
  return `<section class="hero">
    <h1>Black Friday 2026, checked deal by deal.</h1>
    <p>${deals.length} real deals from ${stores.join(", ")} — every price read off a store page or a named deals roundup on Nov 27–28, 2026. No made-up prices, no fake discounts.</p>
    <div class="stats">
      <div><strong>${deals.length}</strong><span>deals</span></div>
      <div><strong>${money(totalSaved)}</strong><span>total savings</span></div>
      <div><strong>${avgOff}%</strong><span>average discount</span></div>
      <div><strong>${hot}</strong><span>at half price or better</span></div>
    </div>
  </section>
  <section class="filters">
    <input id="f-q" type="search" placeholder="Search deals… (try “headphones”)" value="${esc(state.q || "")}">
    <select id="f-cat">${catOpts}</select>
    <select id="f-store">${storeOpts}</select>
    <select id="f-off">
      <option value="0" ${!state.minOff ? "selected" : ""}>Any discount</option>
      <option value="30" ${state.minOff === 30 ? "selected" : ""}>30% off or more</option>
      <option value="50" ${state.minOff === 50 ? "selected" : ""}>50% off or more</option>
    </select>
    <select id="f-sort">
      <option value="pct" ${sort === "pct" ? "selected" : ""}>Biggest % off</option>
      <option value="saved" ${sort === "saved" ? "selected" : ""}>Biggest $ saved</option>
      <option value="price" ${sort === "price" ? "selected" : ""}>Lowest price</option>
    </select>
  </section>
  <p class="count">${list.length} deal${list.length === 1 ? "" : "s"} · ${CHECKED_NOTE}${state.q || state.cat || state.store || state.minOff ? ' · <button id="f-clear" type="button">Clear filters ✕</button>' : ""}</p>
  <section class="grid">${list.map(dealCard).join("") || '<p class="empty">No deals match those filters — try clearing the search.</p>'}</section>`;
}

export function dealPage(d) {
  const v = verdict(d);
  const p = Math.round(pctOff(d) * 100);
  const same = deals.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `<article class="detail">
    <p class="crumb"><a href="#/">← All deals</a> · ${esc(d.category)} · ${esc(d.store)}</p>
    <h1>${esc(d.title)}</h1>
    <div class="verdict ${v.cls} big">${v.label}</div>
    <p class="verdict-note">${v.note}</p>
    <div class="detail-prices">
      <div><span>Sale price</span><strong>${money(d.price)}</strong></div>
      <div><span>Usual price</span><strong class="was-big">${money(d.was)}</strong></div>
      <div><span>You save</span><strong>${money(saved(d))} (${p}% off)</strong></div>
    </div>
    <div class="bar big-bar"><span style="width:${p}%"></span></div>
    <p class="blurb big-blurb">${esc(d.blurb)}</p>
    <p class="checked">Checked ${new Date(d.checked).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} · Source: ${esc(d.source)}</p>
    <a class="buy big-buy" href="${esc(d.url)}" target="_blank" rel="noopener">View this deal at ${esc(d.store)} ↗</a>
    <p class="fine">DealHound links out to the store — the sale itself happens there, and prices can change after our check.</p>
    ${same.length ? `<h2>More in ${esc(d.category)}</h2><section class="grid">${same.map(dealCard).join("")}</section>` : ""}
  </article>`;
}

export function topPage() {
  const top = [...deals].sort((a, b) => pctOff(b) - pctOff(a)).slice(0, 10);
  return `<section class="hero"><h1>Top 10 biggest discounts</h1><p>Ranked by percentage off the usual price — the deals where the saving is hardest to argue with.</p></section>
  <ol class="top-list">${top.map((d, i) => `<li><span class="rank">#${i + 1}</span>${dealCard(d)}</li>`).join("")}</ol>`;
}

export function aboutPage() {
  return `<section class="hero"><h1>How we check a deal</h1>
  <p>A deal only makes this board if a store page or a named deals roundup showed the product, the store, the sale price and the usual price when we checked it. Nothing here is invented, and no price is guessed.</p></section>
  <section class="about">
    <h2>Where the prices come from</h2>
    <ul>
      <li><strong>Amazon deals</strong> — Redmond Pie's “Black Friday 2026: Here Are 100+ Best Deals In Tech” roundup (Nov 27, 2026). Each deal's link is the product link that roundup published; we opened the AirPods Pro 3 link and confirmed it lands on the matching product page.</li>
      <li><strong>Best Buy deals</strong> — read off Best Buy's own product pages on Nov 27, 2026 (TCL TV, MacBook Air M5, Sony WH-1000XM5).</li>
      <li><strong>Walmart deal</strong> — read off Walmart's own product page on Nov 27, 2026 (Beats Studio Pro, $99).</li>
    </ul>
    <h2>The “really a deal” verdict</h2>
    <ul>
      <li><strong>🔥 Real deal</strong> — 50% off or more.</li>
      <li><strong>✅ Worth it</strong> — 30–49% off.</li>
      <li><strong>🟡 Okay discount</strong> — 15–29% off.</li>
      <li><strong>⚠️ Small discount</strong> — under 15% off. Real, but small — buy it for the product, not the deal.</li>
    </ul>
    <h2>What we leave out</h2>
    <p>Deals we could not confirm from a store page or a named roundup never make the board — including three we looked at and dropped: a Lenovo laptop with conflicting prices across sources, a KitchenAid mixer whose price was from an earlier sale, and an iPad mini with different prices for different configurations.</p>
    <p class="checked">${CHECKED_NOTE} · Prices can change after our check — the store's page is always the final word.</p>
  </section>`;
}

export function missing() {
  return `<section class="hero"><h1>That deal isn't here.</h1><p><a href="#/">Back to all deals</a></p></section>`;
}
