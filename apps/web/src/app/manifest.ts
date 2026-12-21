export default function manifest() {
  return {
    name: "PanganDekat",
    short_name: "PanganDekat",
    start_url: "/",
    display: "standalone",
    theme_color: "#166534",
    background_color: "#F7FAF8",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
