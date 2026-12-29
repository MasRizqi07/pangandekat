import { notFound } from "next/navigation";
import Client from "./client";
const routes = new Set([
  "",
  "harga",
  "belanja",
  "bandingkan",
  "tentang-data",
  "privasi",
  "bantuan",
  "masuk",
  "akun",
  "akun/daftar-belanja",
  "akun/laporan",
  "merchant",
  "merchant/harga",
  "merchant/riwayat",
  "admin",
  "admin/laporan",
  "admin/katalog",
  "admin/pedagang",
]);
export async function generateMetadata({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const [root, slug] = (await params).path ?? [];
  const titles: Record<string, string> = {
    admin: "Moderasi dan audit",
    "admin/laporan": "Antrean laporan",
    "admin/pedagang": "Akses toko",
    "admin/katalog": "Katalog dan wilayah",
    "akun/laporan": "Laporan saya",
    "akun/daftar-belanja": "Daftar tersimpan",
    merchant: "Portal pedagang",
    "merchant/harga": "Perbarui harga toko",
    "merchant/riwayat": "Riwayat harga toko",
    belanja: "Daftar belanja",
    bandingkan: "Perbandingan harga",
    harga: "Harga pangan",
  };
  const title =
    titles[[root, slug].filter(Boolean).join("/")] ??
    (!root
      ? "Harga pangan dan daftar belanja"
      : slug && ["harga", "pedagang"].includes(root)
        ? root === "harga"
          ? "Riwayat harga"
          : "Harga di toko"
        : (slug || root).replaceAll("-", " "));
  return { title: title[0].toUpperCase() + title.slice(1) + " | PanganDekat" };
}
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const path = (await params).path?.join("/") ?? "";
  if (!routes.has(path) && !/^(harga|pedagang)\/[0-9a-f-]{36}$/i.test(path))
    notFound();
  return <Client />;
}
