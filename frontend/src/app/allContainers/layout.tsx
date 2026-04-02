import "@/styles/globals.css";

import { type Metadata } from "next";

export const metadata: Metadata = {
  title: "All Fridges and Freezers",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <body>{children}</body>;
}
