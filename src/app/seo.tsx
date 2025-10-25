import Head from 'next/head'

type SEOProps = {
    title?: string
    description?: string
    keywords?: string
}

export const SEO = ({ title, description, keywords }: SEOProps) => {
    return (
        <Head>
            <title>{title}</title>
            <meta name="description" content={description} />
            <meta name="keywords" content={keywords || 'Next.js, TypeScript, TailwindCSS'} />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <link rel="icon" href="/favicon.ico" />
        </Head>
    )
}
