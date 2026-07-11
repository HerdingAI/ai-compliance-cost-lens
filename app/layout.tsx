import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Compliance Cost Lens",
  description:
    "An interactive calculator estimating what AI regulation actually costs a fintech or insurtech, by size and use case. EU AI Act + Colorado SB 26-189. Open source, cited, client-side only.",
  metadataBase: new URL("https://ai-compliance-cost-lens.vercel.app"),
  openGraph: {
    title: "AI Compliance Cost Lens",
    description:
      "Estimate what AI regulation actually costs to avoid the fine. Cited, open-source, client-side only.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
