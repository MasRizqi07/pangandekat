import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2, ShoppingBasket, Minus, Plus, Printer } from "lucide-react";
import { Photo } from "./market";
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
    [withinBudget, setWithinBudget] = useState(false),
    [result, set] = useState<Result>(),
    [error, fail] = useState(""),
    [retry, refresh] = useState(0),
    [title, name] = useState("Belanja mingguan"),
    [lists, stored] = useState<List[]>([]),
    [target, edit] = useState(""),
    [listError, setListError] = useState(false),
    [saving, setSaving] = useState(false);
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
    if (!ok) return;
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
      420,
    );
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [payload, comparing, ok, retry, catalog.prices]);
  useEffect(() => {
    let live = true;
    if (user)
      api<List[]>("shopping-lists?limit=100", "GET", undefined, undefined, true)
        .then((data) => {
          if (live) {
            stored(data);
            setListError(false);
          }
        })
        .catch(() => {
          if (live) setListError(true);
        });
    return () => {
      live = false;
    };
  }, [user, retry]);
  const products = new Map(catalog.products.map((p) => [p.id, p]));
  const quantities = new Map(
    items.map((item) => [item.variantId, item.quantityBase]),
  );
  const product = (id: string) => products.get(id);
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
  const first = result?.completeOptions[0];
  const ranked =
    result?.completeOptions.filter(
      (o) => !include || o.totalEstimateIdr !== null,
    ) ?? [];
  const affordable = ranked.filter(
    (o) => o.remainingIdr !== null && BigInt(o.remainingIdr) >= 0n,
  );
  const limited = Boolean(budget && withinBudget);
  const groups = result
    ? [
        {
          title: include ? "Lengkap dengan ongkos" : "Harga lengkap",
          rows: limited ? affordable : ranked,
        },
        {
          title: "Ongkos belum diketahui · tanpa peringkat",
          rows: include
            ? result.completeOptions.filter((o) => o.totalEstimateIdr === null)
            : [],
        },
        {
          title: "Belum lengkap · tanpa peringkat",
          rows: result.partialOptions,
        },
      ]
    : [];
  const change = (index: number, quantityBase: string) =>
    save(
      items.map((item, i) => (i === index ? { ...item, quantityBase } : item)),
    );
  if (!comparing)
    return (
      <section className="planner">
        <div className="heading">
          <h1>Daftar belanja</h1>
          <Link href="/harga">+ Tambah bahan</Link>
        </div>
        <div className="split plan">
          <div className="box">
            <h2>{items.length} bahan</h2>
            {items.map((i, index) => (
              <div className="row item" key={i.variantId}>
                {product(i.variantId) && <Photo p={product(i.variantId)!} />}
                <label htmlFor={i.variantId}>
                  {product(i.variantId)?.name} ({product(i.variantId)?.unit})
                </label>
                <div className="inline">
                  <button
                    aria-label={
                      "Kurangi 250 " +
                      product(i.variantId)?.unit +
                      " " +
                      product(i.variantId)?.name
                    }
                    className="icon"
                    disabled={Number(i.quantityBase) <= 250}
                    onClick={() =>
                      change(index, String(Number(i.quantityBase) - 250))
                    }
                  >
                    <Minus aria-hidden />
                  </button>
                  <input
                    id={i.variantId}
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
                  <button
                    aria-label={
                      "Naikkan 250 " +
                      product(i.variantId)?.unit +
                      " " +
                      product(i.variantId)?.name
                    }
                    className="icon"
                    disabled={Number(i.quantityBase) > 999999749}
                    onClick={() =>
                      change(index, String(Number(i.quantityBase) + 250))
                    }
                  >
                    <Plus aria-hidden />
                  </button>
                  <button
                    className="light"
                    aria-label={"Hapus " + product(i.variantId)?.name}
                    onClick={() => save(items.filter((j) => j !== i))}
                  >
                    <Trash2 size={18} aria-hidden />
                  </button>
                </div>
                {!valid(i.quantityBase) && (
                  <small role="alert">
                    Jumlah harus positif tanpa awalan nol.
                  </small>
                )}
              </div>
            ))}
            <button className="light" onClick={() => window.print()}>
              <Printer aria-hidden size={18} />
              Cetak daftar
            </button>
          </div>
          <div className="box receipt">
            <h2>Estimasi belanja</h2>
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
              <div aria-live="polite">
                {error ? (
                  <button
                    className="light"
                    onClick={() => refresh((n) => n + 1)}
                  >
                    {error} Coba lagi
                  </button>
                ) : !result ? (
                  "Menghitung harga per toko…"
                ) : !first ? (
                  <p>Belum ada toko dengan harga lengkap.</p>
                ) : (
                  <>
                    <strong className="price">
                      {rp(first.goodsEstimateIdr)}
                    </strong>
                    <p>{first.merchantName} · sebelum ongkos</p>
                    {first.remainingIdr !== null && (
                      <p
                        className={
                          BigInt(first.remainingIdr) < 0n ? "warn" : "good"
                        }
                      >
                        {BigInt(first.remainingIdr) < 0n
                          ? "Kurang " + rp(-BigInt(first.remainingIdr))
                          : "Sisa " + rp(first.remainingIdr)}
                      </p>
                    )}
                  </>
                )}
              </div>
            ) : null}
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
              disabled={
                saving ||
                !ok ||
                title.trim().length < 2 ||
                title.trim().length > 80
              }
              onClick={() =>
                run(async () => {
                  setSaving(true);
                  try {
                    const row = await api<List>(
                      "shopping-lists" + (target ? "/" + target : ""),
                      target ? "PATCH" : "POST",
                      { items, title, budgetIdr: budget || null },
                    );
                    stored([...lists.filter((l) => l.id !== row.id), row]);
                    edit(row.id);
                  } finally {
                    setSaving(false);
                  }
                }, "Daftar tersimpan.")
              }
            >
              {saving ? "Menyimpan…" : "Simpan daftar"}
            </button>
            {listError && (
              <button onClick={() => refresh((n) => n + 1)}>
                Muat ulang daftar tersimpan
              </button>
            )}
          </div>
        ) : (
          <Link href="/masuk">Masuk untuk menyimpan ke akun</Link>
        )}
      </section>
    );
  return (
    <section className="results">
      <Link href="/belanja">Edit daftar</Link>
      <h1>Perbandingan harga</h1>
      <p>
        {catalog.region.name} · {items.length} bahan{" "}
        {budget && valid(budget) ? "· Anggaran " + rp(budget) : ""}{" "}
        {catalog.config.demo && "· Simulasi"}
      </p>
      <details className="box">
        <summary>Ongkos perjalanan per toko (opsional)</summary>
        <p>Isi 0 jika tidak ada ongkos. Kosongkan jika belum tahu biayanya.</p>
        {!catalog.shops.length && <p>Belum ada toko di wilayah ini.</p>}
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
        <p role="status">Menghitung biaya per toko…</p>
      ) : (
        <>
          {budget && (
            <div className="budgetReview">
              <div role="status">
                <strong>
                  {affordable.length} dari {ranked.length} toko sesuai anggaran
                </strong>
                <small>
                  {include
                    ? "Hanya toko dengan harga lengkap dan ongkos yang diketahui."
                    : "Berdasarkan harga lengkap sebelum ongkos perjalanan."}
                </small>
              </div>
              <button
                className="light"
                aria-pressed={withinBudget}
                onClick={() => setWithinBudget(!withinBudget)}
              >
                {withinBudget
                  ? "Tampilkan semua peringkat"
                  : "Saring sesuai anggaran"}
              </button>
            </div>
          )}
          {groups.map(({ rows, title }, k) =>
            k === 1 && !rows.length ? null : (
              <div className="offers" key={k}>
                <h2>
                  {title} ({rows.length})
                </h2>
                {k === 0 && !rows.length && (
                  <p role="status">
                    {limited && ranked.length
                      ? "Semua estimasi melebihi anggaran. Ubah daftar atau tampilkan semua peringkat."
                      : result.completeOptions.length
                        ? "Isi ongkos perjalanan untuk membandingkan total biaya."
                        : "Tidak ada toko dengan seluruh harga terkini."}
                  </p>
                )}
                {k === 0 && rows.length > 0 && (
                  <p className="ranking">
                    Urutan dari{" "}
                    {include
                      ? "total biaya terendah, termasuk ongkos"
                      : "estimasi barang terendah, sebelum ongkos"}
                    .
                  </p>
                )}
                {rows.map((o) => (
                  <article className="box" key={o.merchantId}>
                    <div className="row">
                      <h3>
                        <Link href={"/pedagang/" + o.merchantId}>
                          {o.merchantName}
                        </Link>
                      </h3>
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
                            : rp(
                                include
                                  ? o.totalEstimateIdr
                                  : o.goodsEstimateIdr,
                              )}
                        </h3>
                        {o.remainingIdr !== null && (
                          <p
                            className={
                              BigInt(o.remainingIdr) < 0n ? "warn" : "good"
                            }
                          >
                            {BigInt(o.remainingIdr) < 0n
                              ? "Melebihi anggaran " +
                                rp(-BigInt(o.remainingIdr))
                              : "Sisa anggaran " + rp(o.remainingIdr)}
                          </p>
                        )}
                      </>
                    )}
                    {o.items.map((i) => (
                      <div className="row" key={i.variantId}>
                        <div>
                          {product(i.variantId)?.name} ·{" "}
                          {quantities.get(i.variantId)}{" "}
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
            ),
          )}
        </>
      )}
      <p>
        Estimasi proporsional. Harga kemasan dan stok perlu dikonfirmasi di
        toko.
      </p>
    </section>
  );
}
