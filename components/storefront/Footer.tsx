import Script from "next/script";
import { navTopProducts } from "@/lib/nav-catalog";
import { LAB_LINE } from "@/lib/brand";
import { Logo } from "./Logo";
import { NewsletterForm, NewsletterPopup, PawPattern } from "./Newsletter";

const DISCLAIMER =
  "Important: Products are sold for research use only. Not intended to diagnose, treat, cure or prevent any disease. Always consult a licensed veterinarian before starting any peptide protocol. Statements have not been evaluated by the FDA. K9 Peptides Direct does not provide veterinary consults or screening.";

export function Footer() {
  const top = navTopProducts(4);

  return (
    <>
      <PawPattern />
      <footer>
        <div className="w">
          <div className="foot-card">
            <div className="foot-grid">
              <div className="foot-brand">
                <Logo light />
                <p className="foot-tag">Canine peptides. Tested, labeled, shipped direct.</p>
                <p className="foot-lab">{LAB_LINE}</p>
              </div>
              <div>
                <h4>Shop</h4>
                <a href="/shop">All products</a>
                <a href="/bundles">Bundles</a>
                {top.map((p) => (
                  <a key={p.slug} href={p.href}>
                    {p.name}
                  </a>
                ))}
              </div>
              <div>
                <h4>Quality</h4>
                <a href="/coa">COA library</a>
                <a href="/blog/how-to-read-a-coa">Read a COA</a>
                <a href="/dosing">Research guide</a>
                <a href="/blog">Blog</a>
              </div>
              <div>
                <h4>Support</h4>
                <a href="/faq">FAQ</a>
                <a href="/contact">Contact</a>
                <a href="/about">About</a>
                <a href="/account">My account</a>
              </div>
              <div>
                <h4>Policies</h4>
                <a href="/shipping">Shipping</a>
                <a href="/returns">Returns / Refunds</a>
                <a href="/privacy">Privacy</a>
                <a href="/terms">Terms</a>
              </div>
              <div className="nl-foot">
                <h4>Stay in touch</h4>
                <p className="nl-blurb">Restocks, new products, and the occasional research note.</p>
                <NewsletterForm source="footer" id="nl-foot-email" submitLabel="Join" />
              </div>
            </div>
            <div className="foot-legal">
              <p className="foot-disc">{DISCLAIMER}</p>
              <p className="foot-pay">PAYMENTS · ZELLE · CASH APP · VENMO · PAYPAL · CRYPTO</p>
              <p className="foot-copy">© 2026 K9 Peptides Direct · For research use only. Not for human consumption.</p>
            </div>
          </div>
        </div>
      </footer>
      <NewsletterPopup />
      <Script src="/newsletter.js" strategy="afterInteractive" />
    </>
  );
}
