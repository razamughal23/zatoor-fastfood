import "./globals.css";
import NavLoader from "../components/NavLoader";
import Toaster from "../components/Toaster";
import SwRegister from "../components/SwRegister";

export const metadata = {
  title: "Zatoor Fast Food — POS",
  description: "Point of sale for the restaurant counter",
  manifest: "/manifest.webmanifest",
  // Private staff app: never let search engines index any page.
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export const viewport = {
  themeColor: "#171c28",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SwRegister />
        <NavLoader />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
