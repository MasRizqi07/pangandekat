import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Check,
  Search,
  Store,
  LayoutGrid,
  Rows3,
  Info,
  ShoppingBasket,
  ArrowRight,
  Wheat,
  Carrot,
  Drumstick,
  Leaf,
  SlidersHorizontal,
} from "lucide-react";
import {
  priceIndex,
  rp,
  stamp,
  source,
  pack,
  type Product,
  type Item,
  type Catalog,
} from "../lib/api";
export function Photo({ p }: { p: Product }) {
  return p.image < 0 ? (
    <Wheat aria-hidden />
  ) : (
    <div
      className="photo"
      aria-hidden
      style={{
        backgroundPosition:
          ((p.image % 4) * 100) / 3 + "% " + Math.floor(p.image / 4) * 50 + "%",
      }}
    />
  );
}
export type PickItem = {
  items: Item[];
  add: (p: Product, quantity?: string) => void;
};
export function Market({
  home,
  catalog,
  items,
  add,
}: PickItem & { home: boolean; catalog?: Catalog }) {
  const [q, search] = useState(""),
    [category, filter] = useState("Semua"),
    [unit, setUnit] = useState(""),
    [sort, order] = useState("default"),
    [list, toggle] = useState(false),
    [fresh, only] = useState(false),
    [open, expand] = useState(false);
  const products = catalog?.products ?? [],
    prices = catalog?.prices ?? [],
    shops = catalog?.shops ?? [];
  const { best, coverage, latest, stores } = priceIndex(prices);
  const selected = new Set(items.map((i) => i.variantId));
  const categories = ["Semua", ...new Set(products.map((p) => p.category))];
  const results = products.filter(
    (p) =>
      (category === "Semua" || p.category === category) &&
      (!unit || p.unit === unit) &&
      (!fresh || best.has(p.id)) &&
      p.name.toLowerCase().includes(q.trim().toLowerCase()),
  );
  if (sort === "name")
    results.sort((a, b) => a.name.localeCompare(b.name, "id"));
  if (sort === "recent")
    results.sort((a, b) => (latest.get(b.id) ?? 0) - (latest.get(a.id) ?? 0));
  if (sort === "coverage")
    results.sort((a, b) => (stores.get(b.id) ?? 0) - (stores.get(a.id) ?? 0));
  const filtered =
    category !== "Semua" || q || unit || fresh || sort !== "default";
  function reset() {
    search("");
    filter("Semua");
    setUnit("");
    only(false);
    order("default");
  }
  const field = (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        document.getElementById("board")?.focus();
      }}
    >
      <label htmlFor="food">Cari bahan pangan</label>
      <div className="search">
        <Search aria-hidden size={21} />
        <input
          type="search"
          id="food"
          placeholder="Cari beras…"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <button>Cari harga</button>
      </div>
    </form>
  );
  return (
    <>
      {home ? (
        <section className="hero">
          <div>
            <h1>
              Belanja apa <em>hari ini?</em>
            </h1>
            <p>
              Cari bahan, susun daftar, lalu cek toko mana yang sesuai dengan
              anggaran Anda.
            </p>
            {field}
          </div>
          <Image
            alt=""
            src="/pasar.png"
            width={1774}
            height={887}
            fetchPriority="high"
            loading="eager"
            sizes="(max-width: 640px) 95vw, (max-width: 1200px) 50vw, 610px"
          />
        </section>
      ) : (
        <div className="intro">
          <h1>Harga pangan</h1>
          {field}
        </div>
      )}
      <section id="board" tabIndex={-1} aria-label="Papan harga">
        <div className="heading">
          <div className="inline">
            {home ? (
              <h2>{q ? "Hasil pencarian" : "Papan harga"}</h2>
            ) : (
              <h2>{catalog?.region.name || "Katalog"}</h2>
            )}
            {catalog?.config.demo && (
              <Link href="/tentang-data" className="notice" tabIndex={0}>
                <Info size={16} aria-hidden />
                Data simulasi
              </Link>
            )}
          </div>
          {home && (
            <Link href="/harga">
              Lihat semua <ArrowRight size={18} aria-hidden />
            </Link>
          )}
        </div>
        <div className="filters">
          <label className="categoryPicker">
            <LayoutGrid size={17} aria-hidden />
            {category === "Semua" ? "Kategori" : category}
            <select
              aria-label="Kategori bahan"
              value={category}
              onChange={(e) => filter(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <div className="chips">
            {categories.map((c) => {
              const Icon =
                (
                  {
                    Semua: LayoutGrid,
                    Sembako: Wheat,
                    Bumbu: Leaf,
                    Protein: Drumstick,
                    Sayuran: Carrot,
                  } as Record<string, typeof Leaf>
                )[c] || Leaf;
              return (
                <button
                  key={c}
                  aria-pressed={category === c}
                  onClick={() => filter(c)}
                >
                  <Icon size={17} aria-hidden />
                  {c}
                </button>
              );
            })}
          </div>
          <div className="inline">
            <button
              className="light"
              aria-expanded={open}
              aria-controls="options"
              onClick={() => expand(!open)}
            >
              <SlidersHorizontal aria-hidden size={18} />
              Filter{fresh || unit || sort !== "default" ? " aktif" : ""}
            </button>
            <button
              className="icon"
              aria-label={list ? "Tampilkan kisi" : "Tampilkan baris"}
              onClick={() => toggle(!list)}
            >
              {list ? <LayoutGrid aria-hidden /> : <Rows3 aria-hidden />}
            </button>
          </div>
        </div>
        <div className="options box" id="options" hidden={!open}>
          <label>
            Urutan
            <select value={sort} onChange={(e) => order(e.target.value)}>
              <option value="default">Urutan katalog</option>
              <option value="name">Nama A sampai Z</option>
              <option value="recent">Terbaru per bahan</option>
              <option value="coverage">
                Toko terbanyak dengan harga terkini
              </option>
            </select>
          </label>
          <label>
            Satuan
            <select value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="">Semua satuan</option>
              <option value="g">Berat</option>
              <option value="ml">Volume</option>
            </select>
          </label>
          <label className="inline">
            <input
              type="checkbox"
              checked={fresh}
              onChange={(e) => only(e.target.checked)}
            />
            Harga terkini saja
          </label>
          <button className="light" onClick={reset} disabled={!filtered}>
            Atur ulang
          </button>
        </div>
        {!catalog ? (
          <div role="status" className="loading">
            Memuat harga dan toko…
          </div>
        ) : (
          <>
            <div className="boardSummary" role="status">
              <span>
                {filtered
                  ? results.length + " bahan cocok dengan pencarian Anda."
                  : best.size +
                    " dari " +
                    products.length +
                    " bahan punya harga terkini."}
              </span>
              <span>
                {sort === "recent"
                  ? "Urutan mengikuti catatan terbaru di semua toko."
                  : "Harga terendah per satuan dalam 48 jam terakhir."}
              </span>
            </div>
            <div className={list ? "grid rows" : "grid"}>
              {results.slice(0, home && !filtered ? 8 : undefined).map((p) => {
                const price = best.get(p.id),
                  has = selected.has(p.id);
                return (
                  <article key={p.id} className="card">
                    <Link href={"/harga/" + p.id}>
                      <Photo p={p} />
                      <div>
                        <h3>{p.name}</h3>
                        {price ? (
                          <>
                            <div className="price">
                              {rp(price.priceIdr)} <span>/ {pack(price)}</span>
                            </div>
                            <small>
                              <Store aria-hidden size={15} />
                              {price.merchantName}
                            </small>
                            <small>
                              {source(price.sourceKind)} ·{" "}
                              {stamp(price.observedAt)} · {stores.get(p.id)}{" "}
                              toko
                            </small>
                          </>
                        ) : (
                          <small>
                            Harga terkini belum tersedia. Lihat riwayat.
                          </small>
                        )}
                      </div>
                    </Link>
                    <button
                      className="add"
                      aria-label={(has ? "Buka daftar " : "Tambah ") + p.name}
                      onClick={() => add(p)}
                    >
                      {has ? <Check aria-hidden /> : <Plus aria-hidden />}
                    </button>
                  </article>
                );
              })}
            </div>
            {!results.length ? (
              <div className="box">
                {!products.length ? (
                  "Belum ada bahan di katalog wilayah ini. Coba wilayah lain."
                ) : (
                  <>
                    Bahan tidak ditemukan.{" "}
                    <button onClick={reset}>Hapus filter</button>
                  </>
                )}
              </div>
            ) : (
              <p className="note">
                Jumlah toko menunjukkan cakupan harga terkini di{" "}
                {catalog.region.name}. Periksa stok dan ukuran kemasan di toko.
              </p>
            )}
            {home && (
              <Link className="all" href="/harga">
                Lihat semua harga <ArrowRight size={18} aria-hidden />
              </Link>
            )}
            <section className="shops">
              <h2>Toko di {catalog.region.name}</h2>
              {!shops.length && (
                <p>Belum ada toko di wilayah ini. Pilih wilayah lain.</p>
              )}
              {shops.map((s) => {
                const count = coverage.get(s.id) ?? 0;
                return (
                  <Link key={s.id} href={"/pedagang/" + s.id}>
                    <Store aria-hidden />
                    <span>
                      {s.name}
                      <small>
                        {count
                          ? count + " bahan dengan harga terkini"
                          : "Belum ada harga terkini"}
                      </small>
                    </span>
                    <ArrowRight aria-hidden />
                  </Link>
                );
              })}
            </section>
            {items.length > 0 && (
              <Link className="dock" href="/belanja">
                <ShoppingBasket aria-hidden />
                {items.length} bahan · Buka daftar <ArrowRight aria-hidden />
              </Link>
            )}
          </>
        )}
      </section>
    </>
  );
}
