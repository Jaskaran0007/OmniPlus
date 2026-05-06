import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "OmniPlus | Your On-Demand Super App",
  description: "Connect instantly with top-rated mechanics, cleaners, electricians, and barbers in your neighborhood. Quick, reliable, on-demand services.",
  keywords: "on-demand services, home cleaning, mechanic, electrician, barber, local professionals, OmniPlus",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
