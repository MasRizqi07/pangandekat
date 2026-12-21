import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "./style.css";
export const metadata = {
  title: "PanganDekat • Harga pangan dan daftar belanja",
  description:
    "Bandingkan harga pangan di Surabaya dan rencanakan anggaran belanja.",
  icons: { icon: "/icon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
