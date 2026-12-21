"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  MapPin,
  ChevronDown,
  UserRound,
  ShoppingBasket,
  House,
  ChartNoAxesCombined,
  ArrowRight,
  Search,
  Plus,
  Store,
  Clock3,
  LayoutGrid,
  Wheat,
  Carrot,
  Drumstick,
  Leaf,
  Info,
  Check,
} from "lucide-react";
import {
  api,
  cheapest,
  pack,
  rp,
  stamp,
  source,
  unit,
  type Price,
  type Product,
  type Entry,
  type User,
  type Catalog,
  type Config,
  type Item,
} from "../../lib/api";
import { Planner } from "../../components/planner";
import { Account } from "../../components/account";
export function Photo({ p }: { p: Product }) {
  return p.image < 0 ? (
    <Wheat />
  ) : (
    <div
      className="photo"
      style={{
        backgroundPosition:
          ((p.image % 4) * 100) / 3 + "% " + Math.floor(p.image / 4) * 50 + "%",
      }}
    />
  );
}
export default function Page() {
  const path = usePathname(),
    router = useRouter();
  const [catalog, setCatalog] = useState<Catalog>(),
    [user, setUser] = useState<User>(),
    [retry, refresh] = useState(0),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [message, notify] = useState(""),
    [offline, setOffline] = useState(false);
  const [items, setItems] = useState<Item[]>([]),
    [budget, setBudget] = useState(""),
    [area, setArea] = useState("");
  function save(next: Item[], amount = budget) {
    setItems(next);
    setBudget(amount);
    localStorage.setItem(
      "basket",
      JSON.stringify({ items: next, budget: amount }),
    );
  }
  function add(p: Product) {
    if (items.some((i) => i.variantId === p.id)) return router.push("/belanja");
    if (items.length >= 30) return notify("Maksimal 30 bahan per daftar.");
    save([...items, { variantId: p.id, quantityBase: "1000" }]);
    notify(p.name + " ditambahkan ke daftar belanja.");
  }
  async function run(fn: () => Promise<void>, msg?: string) {
    if (busy) return;
    setBusy(true);
    notify("");
    try {
      await fn();
      if (msg) notify(msg);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Silakan coba lagi.");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    const expire = () => {
      setUser(undefined);
      notify("Sesi berakhir. Silakan masuk kembali.");
    };
    sync();
    window.addEventListener("offline", sync);
    window.addEventListener("online", sync);
    window.addEventListener("expired", expire);
    const timer = setInterval(() => refresh((n) => n + 1), 60000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
      window.removeEventListener("expired", expire);
    };
  }, []);
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => notify(""), 4500);
      return () => clearTimeout(t);
    }
  }, [message]);
  useEffect(() => {
    let alive = true;
    async function load() {
      const [config, regions, products] = await Promise.all([
        api<Config>("config"),
        api<Entry[]>("regions"),
        api<Product[]>(
          "commodities?limit=100",
          "GET",
          undefined,
          undefined,
          true,
        ),
      ]);
      const region =
        regions.find((r) => r.id === (area || localStorage.getItem("area"))) ??
        regions[0];
      if (!region) throw Error("Belum ada wilayah yang didukung.");
      const suffix = "?limit=100&regionId=" + region.id;
      const [shops, prices, me] = await Promise.all([
        api<Entry[]>("merchants" + suffix),
        api<Price[]>("prices" + suffix, "GET", undefined, undefined, true),
        sessionStorage.getItem("session")
          ? api<User>("me").catch((e) => {
              if (sessionStorage.getItem("session")) throw e;
            })
          : null,
      ]);
      if (!alive) return;
      try {
        const stored = JSON.parse(localStorage.getItem("basket") || "{}");
        if (
          Array.isArray(stored.items) &&
          stored.items.every(
            (i: Item) =>
              products.some((p) => p.id === i.variantId) &&
              /^\d{0,9}$/.test(i.quantityBase),
          )
        ) {
          setItems(stored.items);
          setBudget(stored.budget || "");
        }
      } catch {
        notify("Daftar lokal tidak terbaca.");
      }
      setUser(me || undefined);
      setCatalog({ products, shops, prices, config, regions, region });
      setError("");
    }
    load().catch((e) => {
      if (alive) setError(e.message);
    });
    return () => {
      alive = false;
    };
  }, [area, retry, path]);
  if (error || !catalog)
    return (
      <main className="wrap box" role="status">
        {error || "Memuat harga pangan…"}{" "}
        {error && (
          <button onClick={() => refresh((n) => n + 1)}>Coba lagi</button>
        )}
      </main>
    );
  const { region, regions, config } = catalog;
  const active = path.split("/")[1];
  const nav = [
    ["", "Beranda", House],
    ["harga", "Harga Pangan", ChartNoAxesCombined],
    ["belanja", "Daftar Belanja", ShoppingBasket],
    ["akun", "Akun", UserRound],
  ] as const;
  return (
    <>
      <a className="skip" href="#main">
        Ke konten
      </a>
      <header>
        <div className="wrap bar">
          <Link href="/" className="brand">
            <span />
            PanganDekat
          </Link>
          <nav>
            {nav.map(([id, text, Icon]) => (
              <Link
                key={id}
                className={
                  active === id || (id === "belanja" && active === "bandingkan")
                    ? "active"
                    : ""
                }
                href={"/" + id}
              >
                <Icon size={19} />
                {text}
                {id === "belanja" && items.length > 0 && <b>{items.length}</b>}
              </Link>
            ))}
          </nav>
          <label className="loc">
            <MapPin size={18} />
            {region.name}
            <ChevronDown size={16} />
            <select
              aria-label="Pilih wilayah"
              value={region.id}
              onChange={(e) => {
                localStorage.setItem("area", e.target.value);
                setArea(e.target.value);
                setCatalog(undefined);
                router.push("/");
              }}
            >
              {regions.map((r) => (
                <option value={r.id} key={r.id}>
                  {r.name}
                </option>
              ))}
              <option disabled>Wilayah lain belum tersedia</option>
            </select>
          </label>
          <Link href={user ? "/akun" : "/masuk"} className="btn signin">
            <UserRound size={17} />
            {user ? "Akun" : "Masuk"}
          </Link>
        </div>
      </header>
      {offline && (
        <div role="alert" className="warn">
          Anda sedang offline. Harga belum dapat diperbarui.
        </div>
      )}
      <main id="main" className="wrap" aria-busy={busy}>
        {["", "harga", "pedagang"].includes(active) ? (
          <Explorer key={path + region.id} {...{ path, catalog, items, add }} />
        ) : ["belanja", "bandingkan"].includes(active) ? (
          <Planner
            {...{ catalog, items, budget, save, run, user }}
            comparing={active === "bandingkan"}
          />
        ) : ["tentang-data", "privasi", "bantuan"].includes(active) ? (
          <InfoPage active={active} demo={config.demo} />
        ) : (
          <Account
            key={path + region.id + (user?.id || "")}
            {...{ catalog, user, path, run, busy, save }}
            reload={() => refresh((n) => n + 1)}
          />
        )}
      </main>
      <footer className="wrap">
        <span>
          {config.demo
            ? "Data simulasi • Bukan harga aktual"
            : "Estimasi • Ketersediaan tidak dijamin"}
        </span>
        <Link href="/tentang-data">Tentang data</Link>
        <Link href="/privasi">Privasi</Link>
        <Link href="/bantuan">Bantuan</Link>
      </footer>
      {message && (
        <div role="status" className="toast">
          {message}
        </div>
      )}
    </>
  );
}
function Explorer({
  path,
  catalog,
  items,
  add,
}: {
  path: string;
  catalog: Catalog;
  items: Item[];
  add: (p: Product) => void;
}) {
  const [query, setQuery] = useState(""),
    [cat, category] = useState("Semua"),
    [measurement, setUnit] = useState(""),
    [history, setHistory] = useState<Price[]>(),
    [failed, fail] = useState(false),
    [attempt, retry] = useState(0);
  const { products, prices, region, shops, config } = catalog;
  const home = path === "/",
    id = path.split("/")[2],
    detail = path.startsWith("/harga/") && products.find((p) => p.id === id),
    shop = path.startsWith("/pedagang/") && shops.find((s) => s.id === id);
  useEffect(() => {
    if (!detail) return;
    let live = true;
    api<Price[]>(
      "prices/history?limit=100&regionId=" +
        region.id +
        "&variantId=" +
        detail.id,
    )
      .then((h) => {
        if (live) setHistory(h);
      })
      .catch(() => {
        if (live) fail(true);
      });
    return () => {
      live = false;
    };
  }, [detail, region.id, attempt]);
  function button(p: Product, small = false) {
    const has = items.some((i) => i.variantId === p.id);
    return (
      <button
        className={small ? "add" : ""}
        aria-label={(has ? "Buka daftar " : "Tambah ") + p.name}
        onClick={() => add(p)}
      >
        {has ? <Check size={20} /> : <Plus size={20} />}
        {!small && (has ? "Buka daftar belanja" : "Tambah ke daftar")}
      </button>
    );
  }
  const notice = config.demo && (
    <Link className="demo" href="/tentang-data">
      <Info size={15} /> Data simulasi
    </Link>
  );
  if (id) {
    if (!detail && !shop)
      return <Link href="/harga">Data tidak tersedia. Kembali ke katalog</Link>;
    const rows = prices.filter((p) =>
      detail ? p.variantId === id : p.merchantId === id,
    );
    const render = (p: Price) => (
      <article className="row" key={p.id}>
        <div>
          <Link
            href={
              detail ? "/pedagang/" + p.merchantId : "/harga/" + p.variantId
            }
          >
            {detail ? p.merchantName : p.variantLabel}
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
            {p.freshness === "STALE" ? "Lebih dari 48 jam" : "Dalam 48 jam"}
          </small>
        </div>
      </article>
    );
    return (
      <section className="narrow">
        <Link href="/harga">← Harga pangan</Link> {notice}
        <div className="box row">
          {detail && <Photo p={detail} />}
          <div>
            <h1>{detail ? detail.name : shop && shop.name}</h1>
            {region.name} {detail && "· " + detail.category}
          </div>
          {detail && button(detail)}
        </div>
        <h2>Harga terakhir</h2>
        <div className="box">
          {rows.length ? rows.map(render) : "Belum ada harga."}
        </div>
        {detail && (
          <>
            <h2>Riwayat 30 hari</h2>
            <div className="box">
              {failed ? (
                <button
                  onClick={() => {
                    fail(false);
                    retry((n) => n + 1);
                  }}
                >
                  Coba lagi
                </button>
              ) : !history ? (
                "Memuat…"
              ) : history.length ? (
                history.map(render)
              ) : (
                "Belum ada riwayat."
              )}
            </div>
          </>
        )}
        <Link href="/akun/laporan">Laporkan harga</Link>
      </section>
    );
  }
  const byProduct = cheapest(prices);
  const categories = ["Semua", ...new Set(products.map((p) => p.category))];
  const list = products.filter(
    (p) =>
      (cat === "Semua" || cat === p.category) &&
      (!measurement || p.unit === measurement) &&
      p.name.toLowerCase().includes(query.toLowerCase().trim()),
  );
  const search = (
    <form
      className="search"
      onSubmit={(e) => {
        e.preventDefault();
        document.getElementById("results")?.scrollIntoView({ block: "start" });
      }}
    >
      <Search size={21} />
      <input
        type="search"
        aria-label="Cari bahan pangan"
        placeholder="Cari beras, cabai, telur..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button>Cari harga</button>
    </form>
  );
  return (
    <>
      {home ? (
        <section className="hero">
          <div>
            <h1>
              Cek harga pangan,
              <br />
              <em>belanja lebih hemat.</em>
            </h1>
            <p>
              Bandingkan harga di sekitar Anda dan rencanakan
              <br className="wide" /> belanja sesuai anggaran.
            </p>
            {search}
          </div>
        </section>
      ) : (
        <>
          <h1>Jelajahi harga pangan</h1>
          {search}
        </>
      )}
      <div id="results" className="heading">
        <div>
          <h2>
            {query
              ? "Hasil pencarian"
              : home
                ? "Harga pangan terkini"
                : "Katalog pangan"}
          </h2>
          {notice}
        </div>
        {home ? (
          <Link href="/harga">
            Lihat semua <ArrowRight size={17} />
          </Link>
        ) : (
          <select
            aria-label="Satuan"
            value={measurement}
            onChange={(e) => setUnit(e.target.value)}
          >
            <option value="">Semua satuan</option>
            <option value="g">Berat</option>
            <option value="ml">Volume</option>
          </select>
        )}
      </div>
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
              aria-pressed={cat === c}
              key={c}
              onClick={() => category(c)}
            >
              <Icon size={17} />
              {c}
            </button>
          );
        })}
      </div>
      <div className="grid">
        {list
          .slice(0, home && !query && cat === "Semua" ? 8 : undefined)
          .map((p) => {
            const best = byProduct.get(p.id);
            return (
              <article className="card" key={p.id}>
                <Link href={"/harga/" + p.id}>
                  <Photo p={p} />
                  <h3>{p.name}</h3>
                  {best ? (
                    <>
                      <div className="price">
                        {rp(best.priceIdr)} <span>/ {pack(best)}</span>
                      </div>
                      <small>
                        <Store size={15} />
                        {best.merchantName}
                      </small>
                      <small>
                        <Clock3 size={14} />
                        {stamp(best.observedAt)} · {source(best.sourceKind)}
                      </small>
                    </>
                  ) : (
                    <p>Harga terkini belum tersedia · per {unit(p.unit)}</p>
                  )}
                </Link>
                {button(p, true)}
              </article>
            );
          })}
      </div>
      {!list.length && (
        <div className="box">
          Bahan tidak ditemukan.{" "}
          <button
            onClick={() => {
              category("Semua");
              setUnit("");
              setQuery("");
            }}
          >
            Hapus filter
          </button>
        </div>
      )}
      <p>
        Harga per satuan terendah yang tercatat dalam 48 jam terakhir di{" "}
        {region.name}. Stok dan harga akhir dapat berubah.
      </p>
    </>
  );
}
function InfoPage({ active, demo }: { active: string; demo: boolean }) {
  return (
    <section className="narrow box">
      {active === "privasi" ? (
        <>
          <h1>Privasi</h1>
          <p>
            Wilayah dan daftar kerja disimpan di perangkat ini, termasuk saat
            keluar. Hapus melalui Daftar Belanja jika memakai perangkat bersama.
            Kami tidak meminta GPS. Daftar tersimpan terhubung ke akun. Laporan
            yang disetujui menampilkan harga tanpa identitas pelapor. Tindakan
            moderasi dicatat untuk audit.
          </p>
          <Link href="/akun">
            Ajukan akses, koreksi, atau penghapusan data melalui Akun
          </Link>
        </>
      ) : active === "bantuan" ? (
        <>
          <h1>Cara berbelanja</h1>
          <p>
            Pilih wilayah, cari bahan dan tekan +. Ubah jumlah dalam gram atau
            mililiter. Masukkan batas belanja, lalu bandingkan pedagang. Isi
            biaya perjalanan hanya jika diketahui.
          </p>
          <Link href="/akun/laporan">Laporkan perbedaan harga</Link>
        </>
      ) : (
        <>
          <h1>Tentang data</h1>
          {demo && (
            <p>
              Semua harga, toko, laporan dan akun merupakan simulasi lokal.
              Jangan masukkan data pribadi.
            </p>
          )}
          <p>
            Harga pedagang berasal dari pembaruan anggota toko. Laporan
            komunitas baru diterbitkan setelah peninjauan. Harga berusia lebih
            dari 48 jam hanya tampil sebagai riwayat atau data lama. Harga yang
            ditarik dikecualikan dan catatan sebelumnya bisa tampil kembali.
          </p>
          <p>
            Estimasi dihitung proporsional per barang, dibulatkan ke rupiah
            terdekat. Kemasan sebenarnya bisa berbeda. Tidak ada jaminan stok
            atau harga akhir.
          </p>
        </>
      )}
    </section>
  );
}
