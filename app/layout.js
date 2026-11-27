import "./globals.css";

export const metadata = {
  title: "Restaurant POS",
  description: "Point of sale for the restaurant counter",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
