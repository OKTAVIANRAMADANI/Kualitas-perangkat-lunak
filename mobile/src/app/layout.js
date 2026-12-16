import "./globals.css";

export const metadata = {
  title: "BrewSpace Mobile - UMKM Coffee",
  description: "Aplikasi Mobile Tampilan Pelanggan & POS Kedai Kopi Gombengsari",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#F5EFEB] antialiased">
        {children}
      </body>
    </html>
  );
}
