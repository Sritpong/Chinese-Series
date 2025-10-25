import type { Metadata } from "next";
// import { Geist, Geist_Mono } from "next/font/google";
import Script from 'next/script'
import { SEO } from "@/app/seo";
import "@/app/globals.css";
import { ASideContextProvider } from "@/contexts/ASideContext";
import { SeriesContextProvider } from "@/contexts/SeriesContext";
import Navbar from "@/components/navbar/Navbar";
import ASideNavbar from "@/components/navbar/ASide";
import AnalyticsTracker from "./analytics-tracker";
import { Suspense } from "react";
import { ThemeProvider } from "@/contexts/ThemeContext";
import OGIMAGE from "@/assets/og_image.png";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;
const ogImageUrl =
  typeof window === 'undefined'
    ? `${SITE_URL}${OGIMAGE.src}`
    : OGIMAGE.src;

// const geistSans = Geist({
//     variable: "--font-geist-sans",
//     subsets: ["latin"],
// });

// const geistMono = Geist_Mono({
//     variable: "--font-geist-mono",
//     subsets: ["latin"],
// });

export const metadata: Metadata = {
    title: "ดูซีรีส์จีน JEKSERIES ฟรีไม่มีโฆษณา",
    description: "JekSeries - เจ๊กซีรีส์ เว็บไซต์ดูหนังจีน ละครจีน ซีรีส์จีน มินิซีรีส์จีน หนังสั้นจีน หนังสั้นจีนแนวตั้ง หนังจีนสั้น พากย์ไทย ซับไทย ดูฟรี อัปเดตใหม่ทุกวัน ดูง่ายไม่มีโฆษณากวนใจ",
    keywords: "เว็บไซต์ดูหนังจีน, ละครจีน, ซีรีส์จีน, มินิซีรีส์จีน, หนังสั้นจีน, หนังสั้นจีนแนวตั้ง, หนังจีนสั้น, พากย์ไทย, ซับไทย, ดูฟรี, JEK, SERIES, JEK SERIES, JEKSERIES",
    openGraph: {
        title: "ดูซีรีส์จีน JEKSERIES ฟรีไม่มีโฆษณา",
        description: "JekSeries - เจ๊กซีรีส์ เว็บไซต์ดูหนังจีน ละครจีน ซีรีส์จีน มินิซีรีส์จีน หนังสั้นจีน หนังสั้นจีนแนวตั้ง หนังจีนสั้น พากย์ไทย ซับไทย ดูฟรี อัปเดตใหม่ทุกวัน ดูง่ายไม่มีโฆษณากวนใจ",
        images: [
            {
              url: ogImageUrl,
            },
        ],
        type: 'video.tv_show',
        url: `${SITE_URL}`
    },
    twitter: {
        card: 'summary_large_image',
        title: "ดูซีรีส์จีน JEKSERIES ฟรีไม่มีโฆษณา",
        description: "JekSeries - เจ๊กซีรีส์ เว็บไซต์ดูหนังจีน ละครจีน ซีรีส์จีน มินิซีรีส์จีน หนังสั้นจีน หนังสั้นจีนแนวตั้ง หนังจีนสั้น พากย์ไทย ซับไทย ดูฟรี อัปเดตใหม่ทุกวัน ดูง่ายไม่มีโฆษณากวนใจ",
        images: [ogImageUrl]
    },
    robots: 'index, follow',
    alternates: {
        canonical: `${SITE_URL}`
    },
    icons: {
        icon: "/favicon.ico",
        shortcut: "/favicon-32x32.png",
        apple: "/apple-touch-icon.png",
    }
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const GA_ID = process.env.NEXT_PUBLIC_GA_ID

    return (
        <html lang="en">
            <head>
                {
                    GA_ID && (
                        <>
                            <Script
                                strategy="afterInteractive"
                                src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
                            />
                            <Script
                                id="google-analytics"
                                strategy="afterInteractive"
                            >
                                {`
                                    window.dataLayer = window.dataLayer || [];
                                    function gtag(){dataLayer.push(arguments);}
                                    gtag('js', new Date());
                                    gtag('config', '${GA_ID}', {
                                    page_path: window.location.pathname,
                                    });
                                `}
                            </Script>
                        </>
                    )
                }
            </head>
            <body
                className={`antialiased`}
            >
                <Suspense>
                    <AnalyticsTracker />
                </Suspense>
                <ThemeProvider>
                    <ASideContextProvider>
                        <SeriesContextProvider>
                            <Navbar />
                            <ASideNavbar />
                            <div>
                                <div className="flex justify-center min-h-[100vh]">
                                    <div className="w-full p-10 max-w-[1024px] mt-10">
                                        <SEO
                                            title={typeof metadata.title === 'string' ? metadata.title : undefined}
                                            description={typeof metadata.description === 'string' ? metadata.description : undefined}
                                        />
                                        {children}
                                    </div>
                                </div>
                            </div>
                        </SeriesContextProvider>
                    </ASideContextProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
