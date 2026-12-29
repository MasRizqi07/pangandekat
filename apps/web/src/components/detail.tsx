import { useEffect, useState } from "react";
import Link from "next/link";
import { Photo, type PickItem } from "./market";
import {
  api,
  compareUnitPrice,
  isFresh,
  rp,
  source,
  stamp,
  pack,
  type Catalog,
  type Price,
} from "../lib/api";

function History({ region, variant }: { region: string; variant: string }) {
  const [filter, choose] = useState(""),
    [history, show] = useState<Price[]>(),
    [error, fail] = useState(false),
    [attempt, retry] = useState(0);
  useEffect(() => {
    let live = true;
    api<Price[]>(
      "prices/history?limit=100&regionId=" + region + "&variantId=" + variant,
      "GET",
      undefined,
      undefined,
      true,
    )
      .then((h) => {
        if (live) show(h);
      })
      .catch(() => {
        if (live) fail(true);
      });
    return () => {
      live = false;
    };
  }, [region, variant, attempt]);
  const rows = history?.filter((p) => !filter || p.merchantId === filter);
  return (
    <section className="box">
      <h2>Riwayat 30 hari</h2>
      {error ? (
        <div role="alert">
          Riwayat belum bisa dimuat.{" "}
          <button
            onClick={() => {
              fail(false);
              retry((n) => n + 1);
            }}
          >
            Coba lagi
          </button>
        </div>
      ) : !rows ? (
        <p role="status">Memuat riwayat…</p>
      ) : (
        <>
          <label>
            Saring menurut toko
            <select value={filter} onChange={(e) => choose(e.target.value)}>
              <option value="">Semua toko</option>
              {Array.from(
                new Map(history?.map((p) => [p.merchantId, p.merchantName])),
              ).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          {!rows.length && <p>Belum ada catatan dalam 30 hari terakhir.</p>}
          {rows.map((p) => (
            <PriceRow key={p.id} price={p} />
          ))}
        </>
      )}
    </section>
  );
}
function PriceRow({
  price: p,
  shop = false,
}: {
  price: Price;
  shop?: boolean;
}) {
  return (
    <div className="row">
      <div>
        <Link
          href={shop ? "/harga/" + p.variantId : "/pedagang/" + p.merchantId}
        >
          {shop ? p.variantLabel : p.merchantName}
        </Link>
        <small>
          {source(p.sourceKind)} · {stamp(p.observedAt)}
        </small>
      </div>
      <div>
        <strong>
          {rp(p.priceIdr)} / {pack(p)}
        </strong>
        <small>
          {isFresh(p) ? "Dalam " + p.freshnessHours + " jam" : "Harga lama"}
        </small>
      </div>
    </div>
  );
}
export function Detail({
  catalog,
  items,
  add,
  id,
  merchant,
}: PickItem & { catalog: Catalog; id: string; merchant: boolean }) {
  const product = catalog.products.find((p) => p.id === id);
  const listing = merchant ? catalog.shops.find((s) => s.id === id) : product;
  const [quantity, change] = useState("1000");
  if (!listing)
    return (
      <section className="box">
        <h1>Data tidak ada di wilayah ini</h1>
        <Link href="/harga">Kembali ke katalog</Link>
      </section>
    );
  const now = Date.now();
  const rows = catalog.prices.filter((p) =>
    merchant ? p.merchantId === id : p.variantId === id,
  );
  const fresh = rows.filter((p) => isFresh(p, now));
  const stale = rows.filter((p) => !isFresh(p, now));
  if (product) fresh.sort(compareUnitPrice);
  else fresh.sort((a, b) => a.variantLabel.localeCompare(b.variantLabel, "id"));
  const has = items.some((i) => i.variantId === id);
  const valid = /^[1-9]\d{0,8}$/.test(quantity);
  return (
    <>
      <Link href="/harga">Kembali ke harga pangan</Link>
      <div className="split">
        <section className="box summary">
          {product && <Photo p={product} />}
          <h1>{listing.name}</h1>
          <p>
            {catalog.region.name} {product && "· " + product.category}
          </p>
          {product &&
            (has ? (
              <Link href="/belanja" className="btn">
                Buka daftar belanja
              </Link>
            ) : (
              <>
                <label>
                  Jumlah ({product.unit})
                  <input
                    inputMode="numeric"
                    value={quantity}
                    onChange={(e) =>
                      change(e.target.value.replace(/\D/g, "").slice(0, 9))
                    }
                  />
                </label>
                {!valid && (
                  <p role="alert">
                    Isi jumlah lebih dari nol tanpa awalan nol.
                  </p>
                )}
                <button
                  disabled={!valid}
                  onClick={() => add(product, quantity)}
                >
                  Tambah {product.name} ke daftar
                </button>
              </>
            ))}
          <Link href="/akun/laporan">Laporkan harga</Link>
        </section>
        <div>
          <section className="box">
            <h2>Harga terakhir</h2>
            {fresh.length ? (
              <>
                <p className="priceGuide">
                  {merchant
                    ? fresh.length +
                      " bahan dengan harga terkini, diurutkan menurut nama."
                    : fresh.length +
                      " toko dengan harga terkini. Urutan dari harga per satuan terendah, meski ukuran kemasannya berbeda."}
                </p>
                {fresh.map((p) => (
                  <PriceRow key={p.id} price={p} shop={merchant} />
                ))}
              </>
            ) : (
              <p>Belum ada harga terkini. Coba ganti wilayah.</p>
            )}
            {stale.length > 0 && (
              <>
                <h3 className="oldPrices">Di luar perbandingan</h3>
                {stale.map((p) => (
                  <PriceRow key={p.id} price={p} shop={merchant} />
                ))}
              </>
            )}
          </section>
          {product && <History region={catalog.region.id} variant={id} />}
        </div>
      </div>
    </>
  );
}
