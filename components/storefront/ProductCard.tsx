import { productImage } from "@/lib/brand";
import { srcSetFor } from "@/lib/img";
import { displayPrice, formatMoney } from "@/lib/money";

type CardProduct = {
  id: string;
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  image: string;
  priceCents: number;
  salePriceCents?: number | null;
  sku?: string;
  stock?: number;
};

export function ProductCard({ product }: { product: CardProduct }) {
  const price = displayPrice(product);
  const sale = product.salePriceCents != null && product.salePriceCents < product.priceCents;
  const bundle = product.category === "Bundles";
  const inStock = product.stock == null || product.stock > 0;
  return (
    <a className="card pcard" href={`/product/${product.slug}`}>
      <div className="img">
        <span className={`stock${inStock ? "" : " out"}`}>
          <i aria-hidden />
          {inStock ? "In stock" : "Sold out"}
        </span>
        {bundle ? <span className="flag">Bundle</span> : null}
        <img
          src={productImage(product.image)}
          srcSet={srcSetFor(productImage(product.image))}
          sizes="(max-width: 600px) 50vw, (max-width: 1024px) 33vw, 300px"
          alt={`${product.name} — ${product.category}`}
          loading="lazy"
          width={480}
          height={480}
          decoding="async"
        />
      </div>
      <div className="b">
        <span className="tag">{product.category}</span>
        <h3>{product.name}</h3>
        {product.sku ? <span className="mono sku">SKU · {product.sku}</span> : null}
        <p>{product.shortDescription}</p>
        <span className="card-f">
          <span className="price">
            <small>Price</small>
            {sale ? (
              <>
                <s className="was">{formatMoney(product.priceCents)}</s>
                {formatMoney(price)}
              </>
            ) : (
              formatMoney(price)
            )}
          </span>
          <span className="card-go" aria-hidden>
            +
          </span>
        </span>
      </div>
    </a>
  );
}
