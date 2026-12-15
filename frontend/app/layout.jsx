import "./globals.css";
import "./premium.css";
import ServiceWorker from "./components/ServiceWorker";

export const metadata = {
  title: "TerraSense — Soil intelligence, rooted in the field",
  description: "Understand your soil, organize your fields and explore practical growing guidance with TerraSense.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Soil Health Assessment",
  },
};

export const viewport = {
  themeColor: "#173d2d",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}<ServiceWorker /></body>
    </html>
  );
}
