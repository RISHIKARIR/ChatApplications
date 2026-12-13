import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ModalProvider } from "@/context/modalContext";
import NewConvoModal from "@/components/modals/NewConversationModal";
import { Authprovider } from "@/context/authContext";
import { SocketProvider } from "@/context/socketContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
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
        "h-full antialiased",
        inter.variable,
        jetbrainsMono.variable
      )}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <TooltipProvider>
          <Authprovider>
            <SocketProvider>
              <ModalProvider>
                {children}
                <NewConvoModal />
              </ModalProvider>
            </SocketProvider>
          </Authprovider>
          <Toaster position="top-center" theme="dark" />
        </TooltipProvider>
      </body>
    </html>
  );
}
