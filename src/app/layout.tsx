import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SessionProvider } from "@/components/providers/session-provider";
import { UIProvider } from "@/components/ui";
import { CartProvider } from "@/components/cart/cart-context";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TechStore | Tu Tienda de Computadoras",
  description: "Encuentra las mejores computadoras y componentes para tu setup. Ensamblaje personalizado disponible.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full">
      <body className={`${inter.className} min-h-full flex flex-col bg-gray-50`}>
        <SessionProvider>
          <CartProvider>
            <UIProvider>
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </UIProvider>
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
