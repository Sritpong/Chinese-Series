import { Metadata } from 'next'
import { ApiService } from '@/services/api.service'
import WatchPlayerClient from './[slug]/WatchPlayerClient';
import Image from 'next/image';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;

interface PageProps {
  params: { id: string; }
}

// --- Server-side metadata for SEO ---
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const service = new ApiService();
  const res = await service.getSerieById(params.id);
  const data = res.data.data;

  return {
    title: data?.title ? `${data?.title} | ดูซีรีส์จีน JEKSERIES` : 'ดูซีรีส์จีน JEKSERIES',
    description: data?.description ? `${data?.description} - เจ๊กซีรีส์ เว็บไซต์ดูหนังจีน ละครจีน ซีรีส์จีน มินิซีรีส์จีน หนังสั้นจีน หนังสั้นจีนแนวตั้ง หนังจีนสั้น พากย์ไทย ซับไทย ดูฟรี อัปเดตใหม่ทุกวัน ดูง่ายไม่มีโฆษณากวนใจ` : 'JekSeries - เจ๊กซีรีส์ เว็บไซต์ดูหนังจีน ละครจีน ซีรีส์จีน มินิซีรีส์จีน หนังสั้นจีน หนังสั้นจีนแนวตั้ง หนังจีนสั้น พากย์ไทย ซับไทย ดูฟรี อัปเดตใหม่ทุกวัน ดูง่ายไม่มีโฆษณากวนใจ',
    keywords: data?.tags ? `${data?.title ? `${data?.title}, ` : ""}${data?.tags?.join(', ')}, เว็บไซต์ดูหนังจีน, ละครจีน, ซีรีส์จีน, มินิซีรีส์จีน, หนังสั้นจีน, หนังสั้นจีนแนวตั้ง, หนังจีนสั้น, พากย์ไทย, ซับไทย, ดูฟรี, JEK, SERIES, JEK SERIES, JEKSERIES` : "เว็บไซต์ดูหนังจีน, ละครจีน, ซีรีส์จีน, มินิซีรีส์จีน, หนังสั้นจีน, หนังสั้นจีนแนวตั้ง, หนังจีนสั้น, พากย์ไทย, ซับไทย, ดูฟรี, JEK, SERIES, JEK SERIES, JEKSERIES",
    openGraph: {
      title: data?.title ? `${data?.title} | ดูซีรีส์จีน JEKSERIES` : 'ดูซีรีส์จีน JEKSERIES',
      description: data?.description ? `${data?.description} - เจ๊กซีรีส์ เว็บไซต์ดูหนังจีน ละครจีน ซีรีส์จีน มินิซีรีส์จีน หนังสั้นจีน หนังสั้นจีนแนวตั้ง หนังจีนสั้น พากย์ไทย ซับไทย ดูฟรี อัปเดตใหม่ทุกวัน ดูง่ายไม่มีโฆษณากวนใจ` : 'JekSeries - เจ๊กซีรีส์ เว็บไซต์ดูหนังจีน ละครจีน ซีรีส์จีน มินิซีรีส์จีน หนังสั้นจีน หนังสั้นจีนแนวตั้ง หนังจีนสั้น พากย์ไทย ซับไทย ดูฟรี อัปเดตใหม่ทุกวัน ดูง่ายไม่มีโฆษณากวนใจ',
      images: [
        {
          url: data?.poster || '/placeholder.jpg',
        },
      ],
      type: 'video.tv_show',
      url: `${SITE_URL}/watch/${data?.id}/${data?.title.replace(/\s+/g, '-')}`
    },
    twitter: {
      card: 'summary_large_image',
      title: data?.title ? `${data?.title} | ดูซีรีส์จีน JEKSERIES` : 'ดูซีรีส์จีน JEKSERIES',
      description: data?.description ? `${data?.description} - เจ๊กซีรีส์ เว็บไซต์ดูหนังจีน ละครจีน ซีรีส์จีน มินิซีรีส์จีน หนังสั้นจีน หนังสั้นจีนแนวตั้ง หนังจีนสั้น พากย์ไทย ซับไทย ดูฟรี อัปเดตใหม่ทุกวัน ดูง่ายไม่มีโฆษณากวนใจ` : 'JekSeries - เจ๊กซีรีส์ เว็บไซต์ดูหนังจีน ละครจีน ซีรีส์จีน มินิซีรีส์จีน หนังสั้นจีน หนังสั้นจีนแนวตั้ง หนังจีนสั้น พากย์ไทย ซับไทย ดูฟรี อัปเดตใหม่ทุกวัน ดูง่ายไม่มีโฆษณากวนใจ',
      images: [data?.poster || '/placeholder.jpg']
    },
    robots: 'index, follow',
    alternates: {
      canonical: `${SITE_URL}/watch/${data?.id}/${data?.title.replace(/\s+/g, '-')}`
    }
  }
}

// --- Server Component page ---
export default async function WatchPage({ params }: PageProps) {
  const service = new ApiService()
  const res = await service.getSerieById(params.id)
  const serieData = res.data.data

  if (!serieData) {
    return <p className="p-4">ไม่พบซีรีส์นี้</p>
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TVSeries",
    "name": serieData.title,
    "description": serieData.description,
    "image": serieData.poster,
    "url": `${SITE_URL}/watch/${serieData.id}`,
    "numberOfEpisodes": serieData.total_episodes
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="flex flex-col gap-3 bg-card-theme p-3 rounded-lg shadow border border-theme">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex justify-center">
            <div className="w-full h-128 relative aspect-[2/3] rounded-lg overflow-hidden">
              <Image
                  src={serieData.poster || "/placeholder.png"}
                  alt={serieData.title}
                  fill
                  style={{ objectFit: 'cover' }}
                  className="rounded-lg"
                  loading="lazy"
              />
            </div>
            {/* <img
              src={serieData.poster || '/placeholder.jpg'}
              alt={serieData.title}
              className="rounded-lg w-full max-w-[300px]"
            /> */}
          </div>
          <div className="flex flex-col gap-3">
            <h1 className="text-2xl">
              {serieData.title.replace(/\(พากย์ไทย\)/g, '')}&nbsp;
              <span className="text-sm">
                มีทั้งหมด {serieData.total_episodes || serieData.episodes?.length || '0'} ตอน
              </span>
            </h1>
            <h2 className="text-xl">
              เกี่ยวกับเรื่องนี้<br />
              <span className="text-sm font-light">{serieData.description}</span>
            </h2>
          </div>
        </div>

        {/* --- Client Component Player --- */}
        {serieData.episodes && serieData.episodes.length > 0 && (
          <WatchPlayerClient serieData={serieData} />
        )}
      </div>
    </>
  )
}