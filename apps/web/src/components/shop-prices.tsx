import Link from "next/link";
import { isFresh, pack, rp, stamp, type Catalog } from "../lib/api";

export function ShopPrices({
  catalog,
  merchant,
}: {
  catalog: Catalog;
  merchant: string;
}) {
  const prices = new Map(
    catalog.prices
      .filter((p) => p.merchantId === merchant)
      .map((p) => [p.variantId, p]),
  );
  const now = Date.now();
  const current = catalog.products.map((product) => {
    const price = prices.get(product.id);
    return { product, price, fresh: !!price && isFresh(price, now) };
  });
  const missing = current.filter((row) => !row.fresh);
  const valid = current.filter((row) => row.fresh);
  return (
    <>
      <div className="budgetReview">
        <div>
          <strong>
            {valid.length} dari {current.length} bahan punya harga terkini
          </strong>
          <small>
            Catatan yang lebih lama dari 48 jam tidak masuk perbandingan.
          </small>
        </div>
        <Link className="btn" href={"/merchant/harga?toko=" + merchant}>
          Terbitkan harga
        </Link>
      </div>
      {!current.length && (
        <p>Belum ada bahan. Hubungi admin untuk mengisi katalog.</p>
      )}
      {[
        { title: "Perlu pembaruan", rows: missing },
        { title: "Harga terkini", rows: valid },
      ].map(
        ({ title, rows }) =>
          rows.length > 0 && (
            <section key={title}>
              <h2>
                {title} ({rows.length})
              </h2>
              {rows.map(({ product, price }) => (
                <div className="row" key={product.id}>
                  <div>
                    <strong>{product.name}</strong>
                    <small>
                      {price
                        ? rp(price.priceIdr) +
                          " / " +
                          pack(price) +
                          " · " +
                          stamp(price.observedAt)
                        : "Belum ada catatan"}
                    </small>
                  </div>
                  <Link
                    href={
                      "/merchant/harga?toko=" +
                      merchant +
                      "&bahan=" +
                      product.id
                    }
                    aria-label={"Perbarui " + product.name}
                  >
                    Perbarui
                  </Link>
                </div>
              ))}
            </section>
          ),
      )}
    </>
  );
}
