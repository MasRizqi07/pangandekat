import Link from "next/link";
export default function NotFound() {
  return (
    <main className="narrow box">
      <h1>Halaman tidak ditemukan</h1>
      <Link href="/">Kembali ke Beranda</Link>
    </main>
  );
}
