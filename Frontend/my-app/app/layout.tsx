import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ModalProvider } from "./context/modalContext";
import NewConvoModal from "./components/newConvoModal";
import { Authprovider } from "./context/authContext";
import { SocketProvider } from "./context/socketContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pixel Chat",
  description: "Realtime messaging workspace",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full antialiased font-sans",
        geistSans.variable,
        geistMono.variable,
        inter.variable
      )}
    >
      <body className="min-h-full flex flex-col bg-black text-white">
        <Authprovider>
          <SocketProvider>
            <ModalProvider>
              {children}
              <NewConvoModal />
            </ModalProvider>
          </SocketProvider>
        </Authprovider>
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
