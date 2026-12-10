import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EMP Editor — Creative Studio",
  description: "Create, edit and design without limits with EMP Editor.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}