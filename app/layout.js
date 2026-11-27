import "./globals.css";

export const metadata = {
  title: "Zatoor Fast Food — POS",
  description: "Point of sale for the restaurant counter",
  // Private staff app: never let search engines index any page.
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
