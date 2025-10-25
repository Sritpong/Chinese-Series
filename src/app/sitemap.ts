import { MetadataRoute } from 'next'
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;
const API_URL = process.env.NEXT_PUBLIC_API_URL;
const today = new Date().toISOString().split('T')[0];
// function slugify(text: string) {
//   return text
//     .toLowerCase()
//     .replace(/\s+/g, '-')       // space → -
//     .replace(/[()]/g, '')       // ลบวงเล็บ
//     .replace(/[^ก-๙a-z0-9\-]/gi, '') // ลบอักขระพิเศษ
// }

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const res = await fetch(`${API_URL}/series`, { next: { revalidate: 3600 } })
  const data = await res.json()

  const seriesList = data?.data || []
  const seriesUrls = seriesList.map((item: any) => ({
    url: `${SITE_URL}/watch/${item.id}`,
    lastModified: today,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
    images: [item.poster],
  }))

  const staticPages = [
    { url: `${SITE_URL}/`, lastModified: today, priority: 1.0, changeFrequency: 'hourly' },
  ]

  return [...staticPages, ...seriesUrls]
}
