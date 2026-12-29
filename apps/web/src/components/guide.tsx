import Link from "next/link";
export function Guide({ active, demo }: { active: string; demo: boolean }) {
  return (
    <section className="guide narrow box">
      {active === "privasi" ? (
        <>
          <h1>Privasi</h1>
          <h2>Di perangkat ini</h2>
          <p>
            Browser mengingat tema, wilayah, dan daftar belanja terakhir
            meskipun Anda keluar. Kalau memakai perangkat bersama, buka Daftar
            Belanja dan pilih Kosongkan. PanganDekat tidak meminta akses GPS.
          </p>
          <h2>Di akun Anda</h2>
          <p>
            Daftar yang Anda simpan terhubung ke akun. Sesudah moderator
            menyetujui laporan, pengunjung bisa melihat harga tanpa identitas
            pelapor. Kami mencatat keputusan moderator untuk pemeriksaan.
          </p>
          <p>
            Lewat halaman akun, Anda bisa meminta akses, koreksi, atau
            penghapusan data. Operator perlu meninjau permintaan ini.
          </p>
          <Link href="/akun">Buka akun</Link>
        </>
      ) : active === "bantuan" ? (
        <>
          <h1>Merencanakan belanja</h1>
          <ol>
            <li>
              Pilih wilayah di bagian atas. Cari bahan dan tekan tombol tambah.
              Untuk menentukan jumlah sebelum menambah, buka nama bahan.
            </li>
            <li>
              Periksa isi daftar. Isi anggaran kalau ingin melihat sisa uang
              atau kekurangannya.
            </li>
            <li>
              Pilih Bandingkan harga. Isi ongkos jika tahu biayanya. Masukkan
              nol kalau perjalanan gratis. Biarkan kosong jika belum tahu. Pilih
              Saring sesuai anggaran untuk melihat peringkat toko yang biayanya
              tidak melebihi anggaran. Toko dengan data kurang tetap terlihat di
              luar peringkat.
            </li>
          </ol>
          <h2>Harga di toko berbeda?</h2>
          <p>
            Catat harga, isi kemasan, dan waktu Anda melihatnya. Masuk untuk
            mengirim laporan ke moderator.
          </p>
          <Link href="/akun/laporan">Laporkan harga</Link>
        </>
      ) : (
        <>
          <h1>Tentang data</h1>
          {demo && (
            <p className="warn">
              Aplikasi ini memakai toko, akun, dan harga simulasi. Gunakan data
              fiktif saat mencoba fitur.
            </p>
          )}
          <h2>Dari mana harga berasal?</h2>
          <p>
            Anggota toko memperbarui harga dagangan mereka. Moderator memeriksa
            laporan komunitas sebelum harga muncul di katalog.
          </p>
          <h2>Kapan harga bisa dibandingkan?</h2>
          <p>
            Kami memakai catatan terakhir dalam 48 jam untuk bahan dan satuan
            yang sama. Kalau admin menarik harga, catatan sebelumnya bisa muncul
            kembali. Daftar yang belum lengkap tidak mendapat peringkat.
          </p>
          <h2>Cara menghitung total</h2>
          <p>
            Kami menghitung harga sesuai jumlah yang Anda minta dan membulatkan
            setiap baris ke rupiah terdekat. Total dengan ongkos hanya tersedia
            jika Anda mengisi biayanya. Pastikan harga, stok, dan ukuran kemasan
            di toko sebelum membeli.
          </p>
          <Link href="/harga">Lihat harga pangan</Link>
        </>
      )}
    </section>
  );
}
