import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2, ShoppingBasket } from "lucide-react";
import {
  api,
  rp,
  stamp,
  source,
  type Item,
  type Catalog,
  type Run,
  type Result,
  type User,
  type List,
} from "../lib/api";
export function Planner({
  catalog,
  items,
  budget,
  save,
  run,
  user,
  comparing,
}: {
  catalog: Catalog;
  items: Item[];
  budget: string;
  save: (a: Item[], b?: string) => void;
  run: Run;
  user?: User;
  comparing: boolean;
}) {
  const [travel, cost] = useState<Record<string, string>>({}),
    [include, toggle] = useState(false),
    [result, set] = useState<Result>(),
    [error, fail] = useState(""),
    [retry, refresh] = useState(0),
    [title, name] = useState("Belanja mingguan"),
    [lists, stored] = useState<List[]>([]),
    [target, edit] = useState("");
  const valid = (s: string) => /^[1-9]\d{0,8}$/.test(s);
  const ok =
    items.length &&
    items.every((i) => valid(i.quantityBase)) &&
    (!budget || valid(budget)) &&
    Object.values(travel).every((t) => !t || t === "0" || valid(t));
  const regionId = catalog.region.id;
  const payload = JSON.stringify({
    items,
    budgetIdr: budget || undefined,
    regionId,
    sortBy: include ? "TOTAL_WITH_TRANSPORT" : "GOODS_ESTIMATE",
    transportEstimates: Object.entries(travel)
      .filter(([, v]) => v !== "")
      .map(([merchantId, amountIdr]) => ({ merchantId, amountIdr })),
  });
  useEffect(() => {
    if (!comparing || !ok) return;
    let live = true;
    set(undefined);
    fail("");
    const t = setTimeout(
      () =>
        api<Result>("comparisons", "POST", JSON.parse(payload))
          .then((r) => {
            if (live) set(r);
          })
          .catch((e) => {
            if (live) fail(e.message);
          }),
      250,
    );
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [payload, comparing, ok, retry, catalog.prices]);
  useEffect(() => {
    if (user)
      api<List[]>("shopping-lists?limit=100")
        .then(stored)
        .catch((e) => fail(e.message));
  }, [user]);
  const product = (id: string) => catalog.products.find((p) => p.id === id);
  if (!items.length)
    return (
      <section className="box narrow">
        <ShoppingBasket />
        <h1>Daftar belanja masih kosong</h1>
        <p>Tambahkan bahan dari katalog untuk menghitung estimasi per toko.</p>
        <Link className="btn" href="/harga">
          Pilih bahan
        </Link>
      </section>
    );
  if (!comparing)
    return (
      <section className="narrow">
        <div className="heading">
          <h1>Daftar belanja</h1>
          <Link href="/harga">+ Tambah bahan</Link>
        </div>
        <div className="box">
          {items.map((i, index) => (
            <div className="row" key={i.variantId}>
              <strong>{product(i.variantId)?.name}</strong>
              <label className="inline">
                <input
                  className="qty"
                  aria-label={"Jumlah " + product(i.variantId)?.name}
                  inputMode="numeric"
                  value={i.quantityBase}
                  onChange={(e) =>
                    save(
                      items.map((j, k) =>
                        index === k
                          ? {
                              ...j,
                              quantityBase: e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 9),
                            }
                          : j,
                      ),
                    )
                  }
                />
                {product(i.variantId)?.unit}
                <button
                  className="light"
                  aria-label={"Hapus " + product(i.variantId)?.name}
                  onClick={() => save(items.filter((j) => j !== i))}
                >
                  <Trash2 size={18} />
                </button>
              </label>
            </div>
          ))}
          <label>
            Anggaran opsional (Rp)
            <input
              placeholder="Contoh 150000"
              inputMode="numeric"
              value={budget}
              onChange={(e) =>
                save(items, e.target.value.replace(/\D/g, "").slice(0, 9))
              }
            />
          </label>
          {ok ? (
            <Link className="btn" href="/bandingkan">
              Bandingkan harga
            </Link>
          ) : (
            <p role="alert">
              Jumlah dan anggaran yang diisi harus lebih dari nol tanpa awalan
              nol.
            </p>
          )}{" "}
          <button
            className="light"
            onClick={() => {
              if (confirm("Kosongkan daftar dan anggaran di perangkat ini?"))
                save([], "");
            }}
          >
            Kosongkan
          </button>
        </div>
        {user ? (
          <div className="box">
            <h2>Simpan ke akun</h2>
            <label>
              Tujuan
              <select
                value={target}
                onChange={(e) => {
                  edit(e.target.value);
                  name(
                    lists.find((l) => l.id === e.target.value)?.title ||
                      "Belanja mingguan",
                  );
                }}
              >
                <option value="">Daftar baru</option>
                {lists.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Nama daftar
              <input value={title} onChange={(e) => name(e.target.value)} />
            </label>
            <button
              disabled={!ok || title.trim().length < 2}
              onClick={() =>
                run(async () => {
                  const row = await api<List>(
                    "shopping-lists" + (target ? "/" + target : ""),
                    target ? "PATCH" : "POST",
                    { items, title, budgetIdr: budget || null },
                  );
                  stored([...lists.filter((l) => l.id !== row.id), row]);
                  edit(row.id);
                }, "Daftar tersimpan.")
              }
            >
              Simpan daftar
            </button>
            {error}
          </div>
        ) : (
          <Link href="/masuk">Masuk untuk menyimpan ke akun</Link>
        )}
      </section>
    );
  return (
    <section className="narrow">
      <Link href="/belanja">← Edit daftar</Link>
      <h1>Perbandingan harga</h1>
      <p>
        {catalog.region.name} · {items.length} bahan{" "}
        {budget && valid(budget) ? "· Anggaran " + rp(budget) : ""}{" "}
        {catalog.config.demo && "· Simulasi"}
      </p>
      <details className="box">
        <summary>Ongkos perjalanan per toko (opsional)</summary>
        {catalog.shops.map((s) => (
          <label key={s.id}>
            {s.name} (Rp)
            <input
              inputMode="numeric"
              placeholder="Belum diketahui"
              value={travel[s.id] || ""}
              onChange={(e) =>
                cost({
                  ...travel,
                  [s.id]: e.target.value.replace(/\D/g, "").slice(0, 9),
                })
              }
            />
          </label>
        ))}
      </details>
      <label className="inline">
        <input
          type="checkbox"
          checked={include}
          onChange={(e) => toggle(e.target.checked)}
        />
        Urutkan dan hitung anggaran dengan ongkos
      </label>
      {!ok ? (
        <p>Periksa jumlah dan ongkos. Hapus awalan nol.</p>
      ) : error ? (
        <button onClick={() => refresh((n) => n + 1)}>{error} Coba lagi</button>
      ) : !result ? (
        "Menghitung…"
      ) : (
        [result.completeOptions, result.partialOptions].map((rows, k) => (
          <div key={k}>
            <h2>
              {k ? "Belum lengkap · tanpa peringkat" : "Harga lengkap"} (
              {rows.length})
            </h2>
            {!k && !rows.length && (
              <p>Tidak ada toko dengan seluruh harga terkini.</p>
            )}
            {rows.map((o) => (
              <article className="box" key={o.merchantId}>
                <div className="row">
                  <h3>{o.merchantName}</h3>
                  <strong>
                    {o.matchedCount}/{items.length} bahan
                  </strong>
                </div>
                {o.goodsEstimateIdr && (
                  <>
                    <p>
                      Barang {rp(o.goodsEstimateIdr)} · Ongkos{" "}
                      {o.transportEstimateIdr === null
                        ? "belum diketahui"
                        : rp(o.transportEstimateIdr)}
                    </p>
                    <h3>
                      {include ? "Total dengan ongkos" : "Estimasi barang"}{" "}
                      {include && !o.totalEstimateIdr
                        ? "belum dapat diurutkan"
                        : rp(include ? o.totalEstimateIdr : o.goodsEstimateIdr)}
                    </h3>
                    {o.remainingIdr !== null && (
                      <p
                        className={
                          BigInt(o.remainingIdr) < 0n ? "warn" : "good"
                        }
                      >
                        {BigInt(o.remainingIdr) < 0n
                          ? "Melebihi anggaran " + rp(-BigInt(o.remainingIdr))
                          : "Sisa anggaran " + rp(o.remainingIdr)}
                      </p>
                    )}
                  </>
                )}
                {o.items.map((i) => (
                  <div className="row" key={i.variantId}>
                    <div>
                      {product(i.variantId)?.name} ·{" "}
                      {
                        items.find((j) => j.variantId === i.variantId)
                          ?.quantityBase
                      }{" "}
                      {product(i.variantId)?.unit}
                      <small>
                        {i.observedAt && stamp(i.observedAt)}{" "}
                        {i.sourceKind && source(i.sourceKind)}
                      </small>
                    </div>
                    <strong>
                      {i.status === "MISSING"
                        ? "Tidak ada harga"
                        : i.status === "STALE"
                          ? "Harga lama"
                          : rp(i.lineEstimateIdr)}
                    </strong>
                  </div>
                ))}
              </article>
            ))}
          </div>
        ))
      )}
      <p>
        Estimasi proporsional. Harga kemasan dan stok perlu dikonfirmasi di
        toko.
      </p>
    </section>
  );
}
