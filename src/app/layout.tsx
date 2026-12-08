import type { Metadata, Viewport } from "next";
import "@fontsource-variable/noto-sans";
import "@fontsource-variable/noto-sans-telugu";
import "@fontsource-variable/noto-sans-devanagari";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Blue Collar",
  description: "Find nearby workers. Find nearby work.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // theme-color follows the colour zone; see components/providers.tsx.
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
