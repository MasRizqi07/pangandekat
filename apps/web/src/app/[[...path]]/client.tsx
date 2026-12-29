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
  Sun,
  Moon,
  Info,
  X,
} from "lucide-react";
import {
  api,
  sessionToken,
  type User,
  type Entry,
  type Catalog,
  type Item,
  type Price,
  type Product,
  type Config,
} from "../../lib/api";
import { Planner } from "../../components/planner";
import { Account } from "../../components/account";
import { Market } from "../../components/market";
import { Detail } from "../../components/detail";
import { Guide } from "../../components/guide";

const navigation = [
  ["", "Beranda", House],
  ["harga", "Harga Pangan", ChartNoAxesCombined],
  ["belanja", "Daftar Belanja", ShoppingBasket],
  ["akun", "Akun", UserRound],
] as const;
function preference(key: "area" | "theme") {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function readBasket(products: Product[]) {
  const data = JSON.parse(
    localStorage.getItem("basket") || '{"items":[],"budget":""}',
  );
  const ids = new Set(products.map((p) => p.id));
  if (
    !Array.isArray(data.items) ||
    data.items.length > 30 ||
    !data.items.every(
      (i: Item) =>
        ids.delete(i.variantId) &&
        typeof i.quantityBase === "string" &&
        /^\d{0,9}$/.test(i.quantityBase),
    ) ||
    typeof data.budget !== "string" ||
    !/^\d{0,9}$/.test(data.budget)
  )
    throw Error("Daftar di perangkat tidak cocok dengan katalog.");
  return data as { items: Item[]; budget: string };
}
async function loadCatalog(area: string) {
  const [config, regions, products] = await Promise.all([
    api<Config>("config"),
    api<Entry[]>("regions"),
    api<Product[]>("commodities?limit=100", "GET", undefined, undefined, true),
  ]);
  const region = regions.find((r) => r.id === area) ?? regions[0];
  if (!region) throw Error("Belum ada wilayah yang didukung.");
  const suffix = "?limit=100&regionId=" + region.id;
  const [shops, prices] = await Promise.all([
    api<Entry[]>("merchants" + suffix, "GET", undefined, undefined, true),
    api<Price[]>("prices" + suffix, "GET", undefined, undefined, true),
  ]);
  return { products, shops, prices, region, regions, config };
}
export default function Page() {
  const path = usePathname(),
    router = useRouter();
  const [, active, id] = path.split("/");
  const tab =
    (
      {
        bandingkan: "belanja",
        pedagang: "harga",
        merchant: "akun",
        admin: "akun",
        masuk: "akun",
      } as Record<string, string>
    )[active] ?? active;
  const [catalog, setCatalog] = useState<Catalog>(),
    [user, setUser] = useState<User>(),
    [retry, refresh] = useState(0),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [message, notify] = useState(""),
    [offline, setOffline] = useState(false),
    [dark, theme] = useState(false);
  const [items, setItems] = useState<Item[]>([]),
    [budget, setBudget] = useState(""),
    [area, setArea] = useState("");
  function remember(key: "area" | "theme", value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      notify("Pilihan ini hanya berlaku sampai halaman dimuat ulang.");
    }
  }
  function save(next: Item[], amount = budget) {
    try {
      localStorage.setItem(
        "basket",
        JSON.stringify({ items: next, budget: amount }),
      );
    } catch {
      notify("Penyimpanan penuh. Izinkan penyimpanan lokal lalu coba lagi.");
      return false;
    }
    setItems(next);
    setBudget(amount);
    return true;
  }
  function add(p: Product, quantityBase = "1000") {
    if (items.some((i) => i.variantId === p.id)) return router.push("/belanja");
    if (items.length >= 30) return notify("Maksimal 30 bahan per daftar.");
    if (save([...items, { variantId: p.id, quantityBase }]))
      notify(p.name + " masuk daftar belanja.");
  }
  async function run(fn: () => Promise<void>, msg?: string) {
    if (busy) return;
    setBusy(true);
    notify("");
    try {
      await fn();
      if (msg) notify(msg);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Coba lagi.");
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
    theme(
      document.documentElement.dataset.theme === "dark" ||
        preference("theme") === "dark",
    );
    window.addEventListener("offline", sync);
    window.addEventListener("online", sync);
    window.addEventListener("expired", expire);
    const timer = setInterval(() => {
      if (!document.hidden && navigator.onLine) refresh((n) => n + 1);
    }, 60000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
      window.removeEventListener("expired", expire);
    };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => notify(""), 4800);
      return () => clearTimeout(timer);
    }
  }, [message]);
  useEffect(() => {
    let live = true;
    async function load() {
      const [data, me] = await Promise.all([
        loadCatalog(area || preference("area") || ""),
        sessionToken()
          ? api<User>("me").catch((e) => {
              if (sessionToken()) throw e;
            })
          : undefined,
      ]);
      if (!live || (me && !sessionToken())) return;
      try {
        const stored = readBasket(data.products);
        setItems(stored.items);
        setBudget(stored.budget);
      } catch {
        notify(
          "Daftar di perangkat tidak terbaca. Periksa data sebelum menyimpan ulang.",
        );
      }
      setCatalog(data);
      setUser(me || undefined);
      setError("");
    }
    load().catch((e) => {
      if (live) setError(e.message);
    });
    return () => {
      live = false;
    };
  }, [area, retry, path]);
  const region = catalog?.region;
  return (
    <>
      <a className="skip" href="#main" tabIndex={0}>
        Ke konten
      </a>
      <header>
        <div className="wrap bar">
          <Link href="/" className="brand">
            <span />
            PanganDekat
          </Link>
          <nav aria-label="Navigasi utama">
            {navigation.map(([key, text, Icon]) => (
              <Link
                key={key}
                aria-current={key === tab ? "page" : undefined}
                href={"/" + key}
              >
                <Icon size={20} aria-hidden />
                {text}
                {key === "belanja" && items.length > 0 && (
                  <b key={items.length}>{items.length}</b>
                )}
              </Link>
            ))}
          </nav>
          <div className="tools">
            <label className="loc">
              <MapPin size={18} aria-hidden />
              {region?.name || "Wilayah"}
              <ChevronDown size={16} aria-hidden />
              <select
                aria-label="Pilih wilayah"
                disabled={!catalog}
                value={region?.id || ""}
                onChange={(e) => {
                  remember("area", e.target.value);
                  setArea(e.target.value);
                  setCatalog(undefined);
                  if (id && (active === "pedagang" || active === "harga"))
                    router.push("/");
                }}
              >
                {catalog?.regions.map((r) => (
                  <option value={r.id} key={r.id}>
                    {r.name}
                  </option>
                ))}
                <option disabled>Wilayah lain belum tersedia</option>
              </select>
            </label>
            <button
              className="icon"
              aria-label={dark ? "Gunakan tema terang" : "Gunakan tema gelap"}
              onClick={() => {
                theme(!dark);
                remember("theme", dark ? "light" : "dark");
              }}
            >
              {dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
            </button>
            <Link
              href={user ? "/akun" : "/masuk"}
              aria-current={tab === "akun" ? "page" : undefined}
              className="btn signin"
            >
              <UserRound size={18} aria-hidden />
              {user ? "Akun" : "Masuk"}
            </Link>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="wrap" aria-busy={busy}>
        {offline && (
          <p className="warn" role="alert">
            Koneksi terputus. Sambungkan kembali untuk memperbarui harga.
          </p>
        )}
        {error ? (
          <section className="box narrow" role="alert">
            <h1>Harga belum dapat dimuat</h1>
            <p>{error}</p>
            <button
              onClick={() => {
                setError("");
                refresh((n) => n + 1);
              }}
            >
              Coba lagi
            </button>
          </section>
        ) : !active || path === "/harga" ? (
          <Market key={path} home={!active} {...{ catalog, items, add }} />
        ) : !catalog ? (
          <p className="box" role="status">
            Memuat data wilayah dan akun…
          </p>
        ) : (
          <>
            {catalog.config.demo && (
              <Link className="notice" href="/tentang-data">
                <Info size={16} aria-hidden />
                Data simulasi
              </Link>
            )}
            {active === "harga" || active === "pedagang" ? (
              <Detail
                key={path + catalog.region.id}
                {...{ id, catalog, items, add }}
                merchant={active === "pedagang"}
              />
            ) : ["belanja", "bandingkan"].includes(active) ? (
              <Planner
                key={path + catalog.region.id + (user?.id || "")}
                {...{ catalog, items, budget, save, run, user }}
                comparing={active === "bandingkan"}
              />
            ) : ["tentang-data", "privasi", "bantuan"].includes(active) ? (
              <Guide active={active} demo={catalog.config.demo} />
            ) : (
              <Account
                key={path + catalog.region.id + (user?.id || "")}
                {...{ catalog, user, path, run, busy, save }}
                reload={() => refresh((n) => n + 1)}
              />
            )}
          </>
        )}
      </main>
      <footer className="wrap">
        <strong>PanganDekat</strong>
        <Link href="/tentang-data">Tentang data</Link>
        <Link href="/privasi">Privasi</Link>
        <Link href="/bantuan">Bantuan</Link>
      </footer>
      {message && (
        <div role="status" className="toast">
          {message}
          <button
            className="icon"
            aria-label="Tutup pesan"
            onClick={() => notify("")}
          >
            <X size={18} aria-hidden />
          </button>
        </div>
      )}
    </>
  );
}
