import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Jornal",
  description: "Partes de trabajo y control horario",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <nav className="border-b bg-white">
          <div className="mx-auto flex max-w-5xl items-center gap-6 px-8 py-4 text-sm">
            <Link href="/" className="font-bold">
              Jornal
            </Link>
            <Link href="/trabajadores" className="hover:underline">
              Trabajadores
            </Link>
            <Link href="/obras" className="hover:underline">
              Obras
            </Link>
          </div>
        </nav>

        {children}
      </body>
    </html>
  );
}