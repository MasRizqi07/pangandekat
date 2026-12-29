import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ShopPrices } from "./shop-prices";
import { Records } from "./records";
import {
  UserRound,
  Store,
  ClipboardCheck,
  Settings2,
  Users,
} from "lucide-react";
import {
  api,
  isFresh,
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
  save: (a: Item[], b: string) => boolean;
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
    access = path === "/admin/pedagang",
    catalogAdmin = path === "/admin/katalog",
    queue = path === "/admin" || path === "/admin/laporan",
    history = path === "/merchant/riwayat";
  const [reports, rows] = useState<ReportRow[]>([]),
    [lists, store] = useState<List[]>([]),
    [members, group] = useState<Member[]>([]);
  const assigned = new Set(user?.members.map((m) => m.merchant.id));
  const allowedShops = seller ? shops.filter((s) => assigned.has(s.id)) : shops;
  const params = useSearchParams();
  const requestedShop = seller ? params.get("toko") : null;
  const requestedProduct =
    path === "/merchant/harga" ? params.get("bahan") : null;
  const lastSubmission = useRef<{ payload: string; key: string } | null>(null);
  const [selected, choose] = useState(requestedShop || ""),
    merchant =
      allowedShops.find((s) => s.id === selected)?.id ??
      allowedShops[0]?.id ??
      "",
    [variant, select] = useState(requestedProduct || products[0]?.id || ""),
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
    try {
      sessionStorage.setItem("session", token);
    } catch {
      throw Error("Izinkan penyimpanan sesi di peramban untuk masuk.");
    }
    reload();
    router.push("/akun");
  };
  useEffect(() => {
    if (!user) return;
    let live = true;
    async function load() {
      setReady(false);
      fail("");
      if (queue && mod) {
        const data = await api<ReportRow[]>(
          "admin/reports?limit=100&status=" + status,
          "GET",
          undefined,
          undefined,
          true,
        );
        if (live) rows(data);
      } else if (access && admin) {
        const data = await api<Member[]>(
          "admin/memberships?limit=100",
          "GET",
          undefined,
          undefined,
          true,
        );
        if (live) group(data);
      } else if (path === "/akun/laporan") {
        const own = await api<ReportRow[]>(
          "price-reports/mine",
          "GET",
          undefined,
          undefined,
          true,
        );
        if (live) rows(own);
      } else if (!seller && !review) {
        const data = await api<List[]>(
          "shopping-lists?limit=100",
          "GET",
          undefined,
          undefined,
          true,
        );
        if (live) store(data);
      }
      if (live) setReady(true);
    }
    load().catch((e) => {
      if (live) fail(e.message);
    });
    return () => {
      live = false;
    };
  }, [version, user, review, admin, mod, status, path, queue, access, seller]);
  if (!user)
    return (
      <section className="narrow box login">
        <h1>Masuk ke PanganDekat</h1>
        {config.demo ? (
          <>
            <p>
              Simulasi lokal dengan akun bersama. Semua perubahan tersimpan di
              database demo. Gunakan data fiktif saja.
            </p>
            <div className="roles">
              {config.personas.map((name, index) => {
                const Icon =
                  [UserRound, Store, ClipboardCheck, Settings2, Users][index] ||
                  UserRound;
                return (
                  <button
                    key={name}
                    disabled={busy}
                    onClick={() =>
                      run(async () =>
                        login(
                          (
                            await api<{ token: string }>("demo", "POST", {
                              name,
                            })
                          ).token,
                        ),
                      )
                    }
                  >
                    <Icon aria-hidden />
                    <span>
                      {name}
                      <small>
                        {
                          [
                            "Simpan daftar dan kirim harga",
                            "Perbarui harga toko",
                            "Periksa laporan pembeli",
                            "Kelola toko, akses, dan katalog",
                            "Coba akun pembeli kedua",
                          ][index]
                        }
                      </small>
                    </span>
                  </button>
                );
              })}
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
                    email: email.trim(),
                    options: { shouldCreateUser: false },
                  });
                  if (error) throw error;
                  send(true);
                } else {
                  const { data, error } = await supabase.auth.verifyOtp({
                    email: email.trim(),
                    token: code.trim(),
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
                autoComplete="email"
                required
                disabled={sent}
                value={email}
                onChange={(e) => address(e.target.value)}
              />
            </label>
            <p>
              {sent
                ? "Jika email terdaftar, periksa kode masuk di kotak masuk Anda."
                : "Masuk dengan email undangan pilot. Setelah sesi berakhir, minta kode baru."}
            </p>
            {sent && (
              <label>
                Kode dari email
                <input
                  required
                  autoComplete="one-time-code"
                  inputMode="numeric"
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
  if (
    (review && !mod) ||
    ((access || catalogAdmin) && !admin) ||
    (seller && !user.members.length)
  )
    return (
      <section className="box">
        <h1>Akses ditolak</h1> <Link href="/akun">Kembali ke akun</Link>
      </section>
    );
  if (
    (requestedShop && !allowedShops.some((s) => s.id === requestedShop)) ||
    (requestedProduct && !products.some((p) => p.id === requestedProduct))
  )
    return (
      <section className="box">
        <h1>Pilihan tidak tersedia</h1>
        <p>Periksa wilayah, toko, dan bahan sebelum memperbarui harga.</p>
        <Link href="/merchant">Kembali ke portal pedagang</Link>
      </section>
    );
  if (seller && !merchant)
    return (
      <section className="box">
        <h1>Belum ada toko Anda di wilayah ini</h1>
        <p>Pilih wilayah tempat toko Anda terdaftar.</p>
        <Link href="/akun">Kembali ke akun</Link>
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
        {allowedShops.map((s) => (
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
      {[
        ["/akun", "Akun"],
        ["/akun/daftar-belanja", "Daftar tersimpan"],
        ["/akun/laporan", "Laporan saya"],
        ...(user.members.length ? [["/merchant", "Portal pedagang"]] : []),
        ...(mod ? [["/admin", "Moderasi"]] : []),
        ...(mod ? [["/admin/laporan", "Antrean laporan"]] : []),
        ...(admin
          ? [
              ["/admin/katalog", "Katalog dan wilayah"],
              ["/admin/pedagang", "Akses toko"],
            ]
          : []),
      ].map(([href, text]) => (
        <Link
          key={href}
          href={href}
          aria-current={
            path === href || (seller && href === "/merchant")
              ? "page"
              : undefined
          }
        >
          {text}
        </Link>
      ))}
    </div>
  );
  const reportList = (
    <>
      {!reports.length && (
        <p>
          {review
            ? "Tidak ada laporan dengan status ini. Pilih status lain untuk memeriksa keputusan sebelumnya."
            : "Kirim harga yang Anda lihat di toko. Statusnya akan muncul di sini."}
        </p>
      )}
      {reports.map((r) => (
        <article className="box" key={r.id}>
          <h2>
            {r.variant.name} · {r.merchant.name}
          </h2>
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
    <section className="workspace">
      {links}
      <div>
        {error && <button onClick={update}>{error} Coba lagi</button>}
        {!ready && !error && <p role="status">Memuat akun…</p>}
        {review ? (
          <>
            <h1>
              {access
                ? "Kelola pedagang"
                : catalogAdmin
                  ? "Katalog dan wilayah"
                  : path === "/admin/laporan"
                    ? "Antrean laporan"
                    : "Moderasi laporan"}
            </h1>
            {queue && (
              <>
                <label>
                  Status
                  <select
                    value={status}
                    onChange={(e) => filter(e.target.value)}
                  >
                    <option value="PENDING">Menunggu</option>
                    <option value="APPROVED">Disetujui</option>
                    <option value="REJECTED">Ditolak</option>
                  </select>
                </label>
                {ready && reportList}
              </>
            )}
            {admin && access && (
              <>
                <p>
                  Berikan akses untuk toko di {catalog.region.name}. Daftar di
                  bawah mencakup semua wilayah.
                </p>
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
                {ready && !members.length && <p>Belum ada anggota toko.</p>}
                {ready &&
                  members.map((m) => (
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
              </>
            )}
            {admin && (catalogAdmin || path === "/admin") && (
              <>
                <h2>Kualitas data · {catalog.region.name}</h2>
                <div className="box">
                  <p>
                    Pasangan bahan dan toko dengan harga terkini:{" "}
                    {catalog.prices.filter((p) => isFresh(p)).length} dari{" "}
                    {products.length * shops.length}.
                  </p>
                  <p>
                    Harga lama:{" "}
                    {catalog.prices.filter((p) => !isFresh(p)).length}. Belum
                    tercatat:{" "}
                    {products.length * shops.length - catalog.prices.length}.
                  </p>
                </div>
              </>
            )}
            {admin && catalogAdmin && (
              <>
                <div className="adminForms">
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
                    (v) =>
                      mutate("admin/regions/" + catalog.region.id, "PATCH", v),
                  )}
                </div>
                <details className="box">
                  <summary>Tarik harga</summary>
                  {!catalog.prices.length && (
                    <p>Belum ada harga yang bisa ditarik di wilayah ini.</p>
                  )}
                  {catalog.prices.map((p) => (
                    <div key={p.id}>
                      {form(
                        "Tarik",
                        <label>
                          {p.variantLabel} · {p.merchantName} · {rp(p.priceIdr)}{" "}
                          · {stamp(p.observedAt)}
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
            {path === "/admin" && (
              <details id="audit" className="box">
                <summary>Riwayat audit</summary>
                <Records<Log>
                  path="admin/audit"
                  key={version}
                  empty="Belum ada perubahan yang tercatat."
                >
                  {(l) => (
                    <p key={l.id}>
                      {l.action} · {stamp(l.createdAt)} · {l.target} {l.reason}
                    </p>
                  )}
                </Records>
              </details>
            )}
          </>
        ) : seller || path === "/akun/laporan" ? (
          <>
            <h1>
              {history
                ? "Riwayat harga toko"
                : path === "/merchant/harga"
                  ? "Perbarui harga toko"
                  : seller
                    ? "Portal pedagang"
                    : "Laporan saya"}
            </h1>
            {seller && (
              <Link
                href={
                  (history ? "/merchant/harga" : "/merchant/riwayat") +
                  "?toko=" +
                  merchant
                }
              >
                {history ? "Perbarui harga" : "Riwayat harga"}
              </Link>
            )}
            {path === "/merchant" ? (
              <>
                {shopField}
                <ShopPrices catalog={catalog} merchant={merchant} />
              </>
            ) : history ? (
              <>
                {shopField}
                <Records<Price>
                  key={merchant}
                  path={"merchants/" + merchant + "/price-history"}
                  empty="Toko ini belum menerbitkan harga. Pilih Perbarui harga untuk memulai."
                >
                  {(p) => (
                    <p className="box" key={p.id}>
                      {p.variantLabel} · {rp(p.priceIdr)} /{" "}
                      {p.packageQuantityBase} {p.baseUnit} ·{" "}
                      {source(p.sourceKind)} · {stamp(p.observedAt)}{" "}
                      {!isFresh(p) && "· Perlu pembaruan"}
                    </p>
                  )}
                </Records>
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
                      const body = {
                        ...v,
                        variantId: variant,
                        ...(!seller ? { merchantId: merchant } : {}),
                        observedAt: new Date(v.observedAt).toISOString(),
                        inputUnit: current?.unit,
                      };
                      const payload = JSON.stringify([merchant, body]);
                      // Preserve the key if the server committed but its response was lost.
                      if (lastSubmission.current?.payload !== payload)
                        lastSubmission.current = {
                          payload,
                          key: crypto.randomUUID(),
                        };
                      await api(
                        seller
                          ? "merchants/" + merchant + "/prices"
                          : "price-reports",
                        seller ? "PATCH" : "POST",
                        body,
                        lastSubmission.current.key,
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
            {path === "/akun/daftar-belanja" ? (
              <h1>Daftar tersimpan</h1>
            ) : (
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
            )}
            {path !== "/akun/daftar-belanja" && <h2>Daftar tersimpan</h2>}
            {ready && !lists.length && (
              <p>
                Belum ada daftar di akun ini.{" "}
                <Link href="/belanja">Buat daftar belanja</Link>
              </p>
            )}
            {lists.map((l) => (
              <div key={l.id} className="box row">
                <strong>
                  {l.title} · {l.items.length} bahan
                </strong>
                <button
                  onClick={() => {
                    if (
                      confirm("Ganti daftar di perangkat dengan daftar ini?")
                    ) {
                      if (save(l.items, l.budgetIdr || ""))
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
            {path === "/akun" &&
              form(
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
      </div>
    </section>
  );
}
