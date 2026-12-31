
import "./globals.css";

export const metadata = {
  title: "KrishiHaat | Fresh From Farm to Home",
  description:
    "Discover fresh harvests directly from local farmers. Pre-order seasonal crops with KrishiHaat.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
