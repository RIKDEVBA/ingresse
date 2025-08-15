import type { Metadata } from "next";
import { Inter, Teko } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { CartProvider } from "@/components/CartProvider";
import PromoterTracker from "@/components/PromoterTracker";
import MaintenanceCheck from "@/components/maintenance/MaintenanceCheck";
import { TrackingPixels, BodyScripts } from "@/components/tracking/TrackingPixels";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { Suspense } from 'react';
import "./globals.css";

// Removemos a importação dinâmica do layout raiz que é um Server Component

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const teko = Teko({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-teko",
});

export const metadata: Metadata = {
  title: "Pirata Festival | Ingressos",
  description: "Sistema de venda de ingressos para o Pirata Festival",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <link rel="preload" as="image" href="/images/backgrounds/bg.jpg" />
        {/* Pixels de rastreamento no head */}
        <Suspense fallback={null}>
          <TrackingPixels />
        </Suspense>
      </head>
      <body
        className={`${inter.variable} ${teko.variable} antialiased min-h-screen flex flex-col bg-background text-text-primary`}
      >
        <AuthProvider>
          <CartProvider>
            {/* Componente para verificar o modo de manutenção */}
            <Suspense fallback={null}>
              <MaintenanceCheck />
            </Suspense>
            
            {/* Suspense é necessário porque useSearchParams() requer */}
            <Suspense fallback={null}>
              <PromoterTracker />
            </Suspense>
            <Header />
            <main className="flex-grow relative z-10">
              {children}
            </main>
            <Footer />
            
            {/* Scripts customizados no final do body */}
            <Suspense fallback={null}>
              <BodyScripts />
            </Suspense>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
