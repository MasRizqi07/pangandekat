import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  api,
  rp,
  stamp,
  source,
  supabase,
  type Item,
  type Catalog,
  type Run,
  type User,
  type List,
  type Member,
  type Price,
  type ReportRow,
} from "../lib/api";
type Log = {
  id: string;
  action: string;
  target: string;
  reason: string;
  createdAt: string;
};
type Props = {
  catalog: Catalog;
  user?: User;
  run: Run;
  busy: boolean;
  save: (a: Item[], b: string) => void;
  path: string;
  reload: () => void;
};
export function Account({
  catalog,
  user,
  run,
  busy,
  save,
  path,
  reload,
}: Props) {
  const { config, shops, products } = catalog,
    router = useRouter();
  const admin = user?.role === "ADMIN",
    mod = admin || user?.role === "MODERATOR",
    seller = path.startsWith("/merchant"),
    review = path.startsWith("/admin"),
    history = path === "/merchant/riwayat";
  const [reports, rows] = useState<ReportRow[]>([]),
    [lists, store] = useState<List[]>([]),
    [members, group] = useState<Member[]>([]),
    [logs, audit] = useState<Log[]>([]),
    [prices, pricesFor] = useState<Price[]>([]);
  const [merchant, choose] = useState(
      (seller ? user?.members[0]?.merchant.id : shops[0]?.id) || "",
    ),
    [variant, select] = useState(products[0]?.id || ""),
    [status, filter] = useState("PENDING"),
    [version, refresh] = useState(0),
    [error, fail] = useState(""),
    [ready, setReady] = useState(false);
  const current = products.find((p) => p.id === variant);
  const [email, address] = useState(""),
    [code, otp] = useState(""),
    [sent, send] = useState(false);
  const update = () => {
    refresh((n) => n + 1);
    reload();
  };
  const login = async (token: string) => {
    sessionStorage.setItem("session", token);
    reload();
    router.push("/akun");
  };
  useEffect(() => {
    if (!user) return;
    let live = true;
    async function load() {
      setReady(false);
      fail("");
      if (review && mod) {
        const data = await api<ReportRow[]>(
          "admin/reports?limit=100&status=" + status,
        );
        const log = await api<Log[]>("admin/audit");
        const m = admin ? await api<Member[]>("admin/memberships") : [];
        if (live) {
          rows(data);
          audit(log);
          group(m);
        }
      } else if (seller && merchant) {
        const data = await api<Price[]>(
          "merchants/" + merchant + "/price-history",
        );
        if (live) pricesFor(data);
      } else {
        const data = await api<List[]>("shopping-lists?limit=100"),
          own = await api<ReportRow[]>("price-reports/mine");
        if (live) {
          store(data);
          rows(own);
        }
      }
      if (live) setReady(true);
    }
    load().catch((e) => {
      if (live) fail(e.message);
    });
    return () => {
      live = false;
    };
  }, [version, user, review, admin, mod, status, merchant, seller]);
  if (!user)
    return (
      <section className="narrow box">
        <h1>Masuk ke PanganDekat</h1>
        {config.demo ? (
          <>
            <p>
              Simulasi lokal dengan akun bersama. Semua perubahan tersimpan di
              database demo. Gunakan data fiktif saja.
            </p>
            <div className="actions">
              {config.personas.map((name) => (
                <button
                  key={name}
                  disabled={busy}
                  onClick={() =>
                    run(async () =>
                      login(
                        (await api<{ token: string }>("demo", "POST", { name }))
                          .token,
                      ),
                    )
                  }
                >
                  {name}
                </button>
              ))}
            </div>
          </>
        ) : supabase ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(async () => {
                if (!supabase) return;
                if (!sent) {
                  const { error } = await supabase.auth.signInWithOtp({
                    email,
                  });
                  if (error) throw error;
                  send(true);
                } else {
                  const { data, error } = await supabase.auth.verifyOtp({
                    email,
                    token: code,
                    type: "email",
                  });
                  if (error || !data.session)
                    throw Error("Kode tidak berlaku.");
                  await login(data.session.access_token);
                }
              });
            }}
          >
            <label>
              Email
              <input
                type="email"
                required
                disabled={sent}
                value={email}
                onChange={(e) => address(e.target.value)}
              />
            </label>
            {sent && (
              <label>
                Kode dari email
                <input
                  required
                  value={code}
                  onChange={(e) => otp(e.target.value)}
                />
              </label>
            )}
            <button disabled={busy}>
              {sent ? "Verifikasi" : "Kirim kode masuk"}
            </button>
            {sent && (
              <button type="button" onClick={() => send(false)}>
                Kirim ulang
              </button>
            )}
          </form>
        ) : (
          <p>Masuk belum dikonfigurasi.</p>
        )}
      </section>
    );
  if ((review && !mod) || (seller && !user.members.length))
    return (
      <section className="box">
        Akses ditolak. <Link href="/akun">Kembali ke akun</Link>
      </section>
    );
  const mutate = (route: string, method: string, data?: unknown) =>
    run(async () => {
      await api(route, method, data);
      update();
    }, "Perubahan tersimpan.");
  function form(
    label: string,
    fields: React.ReactNode,
    submit: (v: Record<string, string>) => void,
  ) {
    return (
      <form
        className="box"
        onSubmit={(e) => {
          e.preventDefault();
          submit(
            Object.fromEntries(new FormData(e.currentTarget)) as Record<
              string,
              string
            >,
          );
        }}
      >
        {fields}
        <button disabled={busy}>{label}</button>
      </form>
    );
  }
  const shopField = (
    <label>
      Pedagang
      <select
        required
        value={merchant}
        onChange={(e) => choose(e.target.value)}
      >
        {(seller ? user.members.map((m) => m.merchant) : shops).map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
    </label>
  );
  const productField = (
    <label>
      Bahan
      <select required value={variant} onChange={(e) => select(e.target.value)}>
        {products.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </label>
  );
  const links = (
    <div className="actions">
      <Link href="/akun">Akun</Link>
      <Link href="/akun/daftar-belanja">Daftar tersimpan</Link>
      <Link href="/akun/laporan">Laporan saya</Link>
      {!!user.members.length && <Link href="/merchant">Portal pedagang</Link>}
      {mod && <Link href="/admin">Moderasi</Link>}
    </div>
  );
  const reportList = (
    <>
      {!reports.length && <p>Belum ada laporan.</p>}
      {reports.map((r) => (
        <article className="box" key={r.id}>
          <h3>
            {r.variant.name} · {r.merchant.name}
          </h3>
          <p>
            {rp(r.priceIdr)} / {r.packageQuantityBase} {r.variant.unit} ·{" "}
            {stamp(r.observedAt)}
          </p>
          <p>{r.note}</p>
          <strong>
            {r.status === "PENDING"
              ? "Menunggu"
              : r.status === "APPROVED"
                ? "Disetujui"
                : "Ditolak"}
          </strong>{" "}
          {r.reason}
          {review &&
            r.status === "PENDING" &&
            form(
              "Simpan keputusan",
              <>
                <label>
                  Keputusan
                  <select name="decision" required defaultValue="">
                    <option value="">Pilih keputusan</option>
                    <option value="approve">Setujui</option>
                    <option value="reject">Tolak</option>
                  </select>
                </label>
                <label>
                  Alasan
                  <input required minLength={3} name="reason" />
                </label>
              </>,
              (v) =>
                mutate("admin/reports/" + r.id + "/" + v.decision, "POST", {
                  reason: v.reason,
                }),
            )}
        </article>
      ))}
    </>
  );
  const date = new Date();
  const local = new Date(+date - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
  return (
    <section className="narrow">
      {links}
      {error && <button onClick={update}>{error} Coba lagi</button>}
      {!ready && !error && <p>Memuat akun…</p>}
      {review ? (
        <>
          <h1>Moderasi laporan</h1>
          <label>
            Status
            <select value={status} onChange={(e) => filter(e.target.value)}>
              <option value="PENDING">Menunggu</option>
              <option value="APPROVED">Disetujui</option>
              <option value="REJECTED">Ditolak</option>
            </select>
          </label>
          {ready && reportList}
          {admin && (
            <>
              <h2>Kelola pedagang</h2>
              {form(
                "Berikan akses",
                <>
                  {shopField}
                  <label>
                    ID pengguna
                    <input required name="userId" />
                  </label>
                </>,
                (v) =>
                  mutate(
                    "admin/merchants/" + merchant + "/memberships",
                    "POST",
                    v,
                  ),
              )}
              {members.map((m) => (
                <div className="row" key={m.id}>
                  <div>
                    {m.merchant.name}
                    <small>{m.userId}</small>
                  </div>
                  <button
                    disabled={busy}
                    onClick={() =>
                      mutate("admin/memberships/" + m.id, "PATCH", {
                        active: !m.active,
                      })
                    }
                  >
                    {m.active ? "Cabut akses" : "Aktifkan"}
                  </button>
                </div>
              ))}
              <h2>Kualitas data · {catalog.region.name}</h2>
              <div className="box">
                <p>
                  Pasangan bahan dan toko dengan harga terkini:{" "}
                  {catalog.prices.filter((p) => p.freshness === "FRESH").length}{" "}
                  dari {products.length * shops.length}.
                </p>
                <p>
                  Harga lama:{" "}
                  {catalog.prices.filter((p) => p.freshness === "STALE").length}
                  . Belum tercatat:{" "}
                  {products.length * shops.length - catalog.prices.length}.
                </p>
              </div>
              <h2>Katalog dan wilayah</h2>
              {form(
                "Tambah bahan",
                <>
                  <label>
                    Nama varian
                    <input required name="name" />
                  </label>
                  <label>
                    Kategori
                    <input required name="category" />
                  </label>
                  <label>
                    Satuan
                    <select name="unit">
                      <option>g</option>
                      <option>ml</option>
                    </select>
                  </label>
                </>,
                (v) => mutate("admin/commodities", "POST", v),
              )}
              {form(
                "Ubah kategori",
                <>
                  {productField}
                  <label>
                    Kategori baru
                    <input required name="category" />
                  </label>
                </>,
                (v) => mutate("admin/commodities/" + variant, "PATCH", v),
              )}
              {form(
                "Tambah toko",
                <label>
                  Nama toko di {catalog.region.name}
                  <input name="name" required />
                </label>,
                (v) =>
                  mutate("admin/merchants", "POST", {
                    ...v,
                    areaId: catalog.region.id,
                  }),
              )}
              {form(
                "Tambah wilayah",
                <label>
                  Wilayah
                  <input name="name" required />
                </label>,
                (v) => mutate("admin/regions", "POST", v),
              )}
              {form(
                "Perbarui wilayah",
                <label>
                  Nama baru untuk {catalog.region.name}
                  <input name="name" required />
                </label>,
                (v) => mutate("admin/regions/" + catalog.region.id, "PATCH", v),
              )}
              <details className="box">
                <summary>Tarik harga</summary>
                {catalog.prices.map((p) => (
                  <div key={p.id}>
                    {form(
                      "Tarik",
                      <label>
                        {p.variantLabel} · {p.merchantName} · {rp(p.priceIdr)} ·{" "}
                        {stamp(p.observedAt)}
                        <input
                          name="reason"
                          placeholder="Alasan penarikan"
                          required
                          minLength={3}
                        />
                      </label>,
                      (v) =>
                        mutate(
                          "admin/observations/" + p.id + "/withdraw",
                          "POST",
                          v,
                        ),
                    )}
                  </div>
                ))}
              </details>
            </>
          )}
          <details className="box">
            <summary>Riwayat audit</summary>
            {logs.map((l) => (
              <p key={l.id}>
                {l.action} · {stamp(l.createdAt)} · {l.target} {l.reason}
              </p>
            ))}
          </details>
        </>
      ) : seller || path === "/akun/laporan" ? (
        <>
          <h1>{seller ? "Portal pedagang" : "Laporan saya"}</h1>
          {seller && (
            <Link href={history ? "/merchant/harga" : "/merchant/riwayat"}>
              {history ? "Perbarui harga" : "Riwayat harga"}
            </Link>
          )}
          {history ? (
            <>
              {shopField}
              {ready &&
                prices.map((p) => (
                  <p key={p.id}>
                    {p.variantLabel} · {rp(p.priceIdr)} /{" "}
                    {p.packageQuantityBase} {p.baseUnit} ·{" "}
                    {source(p.sourceKind)} · {stamp(p.observedAt)}{" "}
                    {p.freshness === "STALE" && "· Perlu pembaruan"}
                  </p>
                ))}
            </>
          ) : (
            form(
              seller ? "Terbitkan harga" : "Kirim laporan",
              <>
                {shopField}
                {productField}
                <label>
                  Harga (Rp)
                  <input
                    required
                    name="priceIdr"
                    pattern="[1-9][0-9]{0,8}"
                    inputMode="numeric"
                  />
                </label>
                <label>
                  Isi kemasan ({current?.unit})
                  <input
                    required
                    name="inputQuantity"
                    defaultValue="1000"
                    inputMode="numeric"
                    pattern="[1-9][0-9]{0,5}"
                  />
                </label>
                <label>
                  Waktu pengamatan (waktu perangkat)
                  <input
                    required
                    name="observedAt"
                    type="datetime-local"
                    defaultValue={local}
                  />
                </label>
                {!seller && (
                  <label>
                    Catatan tanpa data pribadi
                    <input name="note" maxLength={300} />
                  </label>
                )}
                <p>
                  {seller
                    ? "Harga langsung tampil di katalog."
                    : "Laporan menunggu moderasi. Unggah bukti dinonaktifkan."}
                </p>
              </>,
              (v) =>
                run(
                  async () => {
                    await api(
                      seller
                        ? "merchants/" + merchant + "/prices"
                        : "price-reports",
                      seller ? "PATCH" : "POST",
                      {
                        ...v,
                        variantId: variant,
                        ...(!seller ? { merchantId: merchant } : {}),
                        observedAt: new Date(v.observedAt).toISOString(),
                        inputUnit: current?.unit,
                      },
                      crypto.randomUUID(),
                    );
                    update();
                  },
                  seller ? "Harga diterbitkan." : "Laporan terkirim.",
                ),
            )
          )}
          {!seller && ready && reportList}
        </>
      ) : (
        <>
          <div className="box">
            <h1>Akun saya</h1>
            <p>
              {user.role} · {user.id}
            </p>
            <button
              onClick={() =>
                run(async () => {
                  sessionStorage.removeItem("session");
                  window.dispatchEvent(new Event("expired"));
                  if (!config.demo) await supabase?.auth.signOut();
                  router.push("/");
                }, "Anda sudah keluar.")
              }
            >
              Keluar
            </button>
          </div>
          <h2>Daftar tersimpan</h2>
          {ready && !lists.length && (
            <Link href="/belanja">Buat daftar belanja</Link>
          )}
          {lists.map((l) => (
            <div key={l.id} className="box row">
              <strong>
                {l.title} · {l.items.length} bahan
              </strong>
              <button
                onClick={() => {
                  if (confirm("Ganti daftar di perangkat dengan daftar ini?")) {
                    save(l.items, l.budgetIdr || "");
                    router.push("/belanja");
                  }
                }}
              >
                Buka
              </button>
              <button
                className="light"
                onClick={() => {
                  if (confirm("Arsipkan daftar ini?"))
                    mutate("shopping-lists/" + l.id, "DELETE");
                }}
              >
                Arsipkan
              </button>
            </div>
          ))}
          {form(
            "Ajukan permintaan",
            <label>
              Permintaan data pribadi
              <select name="kind">
                <option>Akses</option>
                <option>Koreksi</option>
                <option>Penghapusan</option>
              </select>
            </label>,
            (v) => mutate("privacy-requests", "POST", v),
          )}
        </>
      )}
    </section>
  );
}
