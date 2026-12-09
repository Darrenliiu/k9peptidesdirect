import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { Footer } from "@/components/storefront/Footer";
import { Header } from "@/components/storefront/Header";
import { JsonLd } from "@/components/storefront/JsonLd";
import { breadcrumbJsonLd, faqJsonLd, graphJsonLd, pageSeo } from "@/lib/seo";
import { banStyle } from "@/lib/img";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "FAQ", path: "/faq" },
];

export const metadata = pageSeo({
  title: "Frequently Asked Questions",
  description:
    "Answers on safety, veterinary guidance, shipping, dosing, certificates of analysis, and returns for K9 Peptides Direct research-grade canine peptides.",
  path: "/faq",
  image: "/images/goal-senior.webp",
});

const QA = [
  {
    q: "Are peptides safe for dogs?",
    a: "Research is emerging and products are sold for research use only. Talk to your own veterinarian before starting any protocol. They are not intended to diagnose, treat, cure, or prevent disease.",
  },
  {
    q: "Do I need a prescription?",
    a: "Products are sold for research use. We don't provide veterinary consults, screening or prescriptions, so talk to your own veterinarian about whether any protocol is appropriate.",
  },
  {
    q: "How are products shipped?",
    a: "Insulated cold packs with typical 1–3 day transit. Free cold-pack shipping on orders over $150.",
  },
  {
    q: "How do I choose a dose?",
    a: "Use the weight-based research guide and confirm every protocol with your veterinarian. Charts in the box are educational references, not prescriptions.",
  },
  {
    q: "Can I see test results?",
    a: "Published batch certificates appear on the product page and in the COA library. Until a lot file is posted, the library shows a coming-soon state — no certificate should be inferred from catalog copy.",
  },
  {
    q: "What's your return policy?",
    a: "Unopened products may be returned within 30 days. Contact support@k9peptidesdirect.com to start a return.",
  },
];

export default function FaqPage() {
  return (
    <>
      <JsonLd data={graphJsonLd([breadcrumbJsonLd(crumbs), faqJsonLd(QA)])} />
      <Header />
      <main id="main" tabIndex={-1}>
      <section className="ban" style={banStyle("/images/goal-senior.webp")}>
        <div className="w">
          <h1>Frequently asked questions</h1>
          <p style={{ fontSize: 18, opacity: 0.9 }}>
            Straight answers on safety, dosing, shipping and testing.
          </p>
        </div>
      </section>
      <section className="sec">
        <div className="w">
          <Breadcrumbs items={crumbs} />
          <p>
            More detail lives in the{" "}
            <a href="/dosing" style={{ color: "var(--blue)" }}>
              research guide
            </a>
            ,{" "}
            <a href="/blog" style={{ color: "var(--blue)" }}>
              journal
            </a>
            ,{" "}
            <a href="/coa" style={{ color: "var(--blue)" }}>
              COA library
            </a>
            ,{" "}
            <a href="/blog/how-to-read-a-coa" style={{ color: "var(--blue)" }}>
              COA explainer
            </a>
            ,{" "}
            <a href="/about" style={{ color: "var(--blue)" }}>
              quality standard
            </a>
            , and{" "}
            <a href="/contact" style={{ color: "var(--blue)" }}>
              contact page
            </a>
            .
          </p>
          {QA.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>
      </main>
      <Footer />
    </>
  );
}
