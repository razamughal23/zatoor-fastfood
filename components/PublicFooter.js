import Link from "next/link";
import { SITE } from "../lib/publicSite";

export default function PublicFooter() {
  return (
    <footer className="pub-footer">
      <div className="pub-wrap pub-footer-grid">
        <div>
          <div className="pub-footer-brand">{SITE.name}</div>
          <p>
            {SITE.tagline}. Serving {SITE.area} with pizzas, shawarma, wraps,
            burgers, loaded fries and family deals.
          </p>
          <a
            className="pub-btn pub-btn-whatsapp"
            href={`https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
              `Hi ${SITE.name}! I want to place an order`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Order on WhatsApp
          </a>
        </div>
        <div>
          <div className="pub-footer-h">Contact</div>
          <ul>
            <li>
              <a href={`tel:${SITE.phoneTel}`}>📞 {SITE.phoneDisplay}</a>
            </li>
            <li>🚚 Free delivery within 2 km · Rs 100 up to 6 km</li>
            <li>
              <Link href="/menu">🍽️ See the full menu</Link>
            </li>
          </ul>
        </div>
        <div>
          <div className="pub-footer-h">Visit Us</div>
          <p>{SITE.address}</p>
        </div>
      </div>
      <div className="pub-footer-base">
        © {new Date().getFullYear()} {SITE.name} — {SITE.area}
      </div>
    </footer>
  );
}
