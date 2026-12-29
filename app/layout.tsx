import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";
import "./game/armory.css";
import "./game/journey.css";
import "./game/draft.css";
import "./game/observatory.css";
import "./game/gilding.css";

const title = "TEARFALL 泪渊 — 沉月圣堂";
const description =
  "四名旅人，十二道法术。潜入沉没的圣堂，守护灵舟，在风暴中点亮长夜。";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    "localhost:3000";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") || host.startsWith("127.0.0.1")
      ? "http"
      : "https");
  const origin = `${protocol}://${host}`;
  const imageUrl = new URL("/og.png", origin).toString();

  return {
    title,
    description,
    icons: { icon: "/art/mark.svg" },
    openGraph: {
      title,
      description,
      type: "website",
      images: [
        {
          url: imageUrl,
          width: 1600,
          height: 900,
          alt: "TEARFALL 泪渊：绯灯骑士与沉月圣堂",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#070d1b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
