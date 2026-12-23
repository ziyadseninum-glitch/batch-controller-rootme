import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Live Batch",
  description: "Live batch countdown",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
