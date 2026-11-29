"use client";

/* The full public menu — deals, every category with photos/sizes,
   extra toppings, and a live search box. Rendered on the homepage
   (the landing page and the menu are one page now). Data comes from
   the bundled shared module (lib/menuData.js) via props. */

import { useEffect, useMemo, useState } from "react";
import AddToCartButton from "./AddToCartButton";
import { docToPublicMenu } from "../lib/menuDoc";
import { SITE } from "../lib/publicSite";
import { formatRs } from "../lib/format";

function priceText(item) {
  if (item.sizes && item.sizes.length) {
    return item.sizes
      .map((s) => `${s.name} ${formatRs(s.pricePaisa)}`)
      .join(" · ");
  }
  return formatRs(item.pricePaisa);
}

export default function PublicMenu({ categories, deals, toppings }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  /* Menu source (owner's workflow): the menu lives in ONE file,
     /menu.json. The props carry the bundled copy of that same file
     (imported in code) so the page renders instantly and never
     breaks; after mount we fetch /menu.json and swap it in when it
     is valid — a newer menu.json on the server wins, no rebuild of
     this component's data needed. */
  const [fetchedDoc, setFetchedDoc] = useState(null);
  useEffect(() => {
    let on = true;
    fetch("/menu.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (
          on &&
          d &&
          Array.isArray(d.categories) &&
          Array.isArray(d.items) &&
          Array.isArray(d.deals)
        ) {
          setFetchedDoc(d);
        }
      })
      .catch(() => {});
    return () => {
      on = false;
    };
  }, []);
  const liveMenu = useMemo(
    () => (fetchedDoc ? docToPublicMenu(fetchedDoc) : null),
    [fetchedDoc]
  );
  const menuCats = liveMenu ? liveMenu.categories : categories;
  const menuDeals = liveMenu ? liveMenu.deals : deals;

  const visibleCats = useMemo(() => {
    if (!q) return menuCats;
    return menuCats
      .map((c) => ({
        ...c,
        items: c.items.filter(
          (i) =>
            i.name.toLowerCase().includes(q) ||
            (i.desc || "").toLowerCase().includes(q)
        ),
      }))
      .filter((c) => c.items.length > 0);
  }, [menuCats, q]);

  const visibleDeals = useMemo(() => {
    if (!q) return menuDeals;
    return menuDeals.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        (d.description || "").toLowerCase().includes(q)
    );
  }, [menuDeals, q]);

  const matchCount = useMemo(
    () =>
      visibleCats.reduce((s, c) => s + c.items.length, 0) +
      visibleDeals.length,
    [visibleCats, visibleDeals]
  );

  return (
    <>
      <div className="pub-search-wrap">
        <input
          className="pub-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="🔍 Search the menu — try “zinger”, “pizza”, “deal”…"
          aria-label="Search the menu"
        />
        {q ? (
          <p className="pub-search-count">
            {matchCount} match{matchCount !== 1 ? "es" : ""} for “{query.trim()}”
            {" · "}
            <button
              type="button"
              className="pub-search-clear"
              onClick={() => setQuery("")}
            >
              Clear
            </button>
          </p>
        ) : (
          <div className="pub-chip-row">
            <a href="#deals" className="pub-chip">
              🎁 Deals
            </a>
            {categories.map((c) => (
              <a key={c.id} href={`#${c.id}`} className="pub-chip">
                {c.title}
              </a>
            ))}
          </div>
        )}
      </div>

      {q && matchCount === 0 ? (
        <p className="pub-no-results">
          Nothing on the menu matches “{query.trim()}” — try a shorter word,
          or call us at {SITE.phoneDisplay} and we will sort you out.
        </p>
      ) : null}

      {/* DEALS */}
      {visibleDeals.length > 0 ? (
        <section id="deals" className="pub-menu-section">
          <div className="pub-menu-head">
            <div>
              <div className="pub-kicker">{visibleDeals.length} deals</div>
              <h2>Deals</h2>
            </div>
          </div>
          <div className="pub-grid">
            {visibleDeals.map((deal) => (
              <div key={deal.id} className="pub-deal-card">
                {deal.badge ? (
                  <span className="pub-deal-badge">{deal.badge}</span>
                ) : deal.popular ? (
                  <span className="pub-deal-badge">Popular</span>
                ) : null}
                <div className="pub-deal-name">{deal.name}</div>
                <p className="pub-deal-desc">{deal.description}</p>
                <div className="pub-deal-foot">
                  <span className="pub-deal-price">
                    {formatRs(deal.pricePaisa)}
                  </span>
                  <AddToCartButton
                    name={deal.name}
                    pricePaisa={deal.pricePaisa}
                    image={null}
                    lineKey={`deal:${deal.id}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* CATEGORIES */}
      {visibleCats.map((cat) => (
        <section key={cat.id} id={cat.id} className="pub-menu-section">
          <div className="pub-menu-head">
            <div>
              <div className="pub-kicker">
                {cat.items.length} item{cat.items.length !== 1 ? "s" : ""}
              </div>
              <h2>{cat.title}</h2>
            </div>
            <a
              className="pub-btn pub-btn-whatsapp"
              href={`https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
                `Hi ${SITE.name}! I want to order: ${cat.title}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Order {cat.title}
            </a>
          </div>
          <ul className="pub-item-grid">
            {cat.items.map((item) => (
              <li key={item.name} className="pub-menu-item">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.image}
                    alt={item.name}
                    className="pub-menu-thumb"
                  />
                ) : null}
                <div className="pub-menu-item-body">
                  <div>
                    <h3>{item.name}</h3>
                    {item.desc ? <p>{item.desc}</p> : null}
                  </div>
                  <div className="pub-menu-item-foot">
                    <span className="pub-price">{priceText(item)}</span>
                    <AddToCartButton
                      name={item.name}
                      pricePaisa={item.pricePaisa}
                      sizes={item.sizes}
                      image={item.image}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {/* EXTRA TOPPINGS */}
      {!q ? (
        <section className="pub-menu-section">
          <div className="pub-toppings">
            <div className="pub-deal-name" style={{ color: "#d97706" }}>
              Extra Toppings
            </div>
            <p className="pub-deal-desc">
              Add-ons per size (Small / Medium / Large / Extra Large)
            </p>
            <table className="pub-toppings-tbl">
              <thead>
                <tr>
                  <th>Topping</th>
                  <th>S</th>
                  <th>M</th>
                  <th>L</th>
                  <th>XL</th>
                </tr>
              </thead>
              <tbody>
                {toppings.map((t) => (
                  <tr key={t.name}>
                    <td>{t.name}</td>
                    <td>{t.prices.Small}</td>
                    <td>{t.prices.Medium}</td>
                    <td>{t.prices.Large}</td>
                    <td>{t.prices["Extra Large"]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </>
  );
}
