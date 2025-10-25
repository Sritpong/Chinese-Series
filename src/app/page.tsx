'use client'
import Loading from "@/components/loading";
import Pagination from "@/components/pagination";
import { useSeriesContext } from "@/contexts/SeriesContext";
import Image from "next/image";
// import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

function slugify(title: string) {
    return title
        .trim()                        // ตัดเว้นวรรคหน้าหลัง
        .replace(/\s+/g, "-");         // แทนที่เว้นวรรคด้วย -
}

export default function Home() {
    const { series, loadingSeries } = useSeriesContext();
    const [page, setPage] = useState<number>(1);
    const [limit, setLimit] = useState<number>(20);
    const [searchValue, setSearchValue] = useState<string>('');
    const [redirecting, setRedirecting] = useState<boolean>(false);

    return (
        loadingSeries || redirecting ? <Loading /> :
        <div className="flex flex-col gap-3">
            <div className="flex items-center justify-end">
                <input
                    id="search"
                    name="search"
                    type="text"
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchValue(e.target.value)}
                    value={searchValue}
                    placeholder="ค้นหาซีรีส์"
                    className={`mt-1 block rounded-md border border-theme py-1 px-2
                        focus:outline-none focus:ring-blue-500 focus:border-blue-500 font-light bg-card-theme`}
                />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {
                    (searchValue.trim().length > 0 ? series.filter((element) => element.title.includes(searchValue.trim())) : series.slice((page - 1) * limit, ((page - 1) * limit) + limit)).map((serie: SeriesListType, index: number) => (
                        <Link
                            href={`/watch/${serie.id}/${slugify(serie.title)}`}
                            key={`serie-${index}`}
                            className={`
                                bg-card-theme p-4 rounded-lg flex justify-betweeen flex-col gap-2 cursor-pointer
                                hover:scale-105 transition-all duration-[.2s] shadow border border-theme
                            `}
                            onClick={() => setRedirecting(true)}
                        >
                            <div className="w-full relative aspect-[2/3] rounded-lg overflow-hidden">
                                <Image
                                    src={serie.poster || "/placeholder.png"}
                                    alt={serie.title}
                                    fill
                                    style={{ objectFit: 'cover' }}
                                    className="rounded-lg"
                                    loading="lazy"
                                />
                                {
                                    serie.title.includes("พากย์ไทย") ? (
                                        <div className="absolute top-1 right-1 text-white text-xs font-medium px-2 py-1 rounded z-10">
                                            <p className="bg-blue-500/80 p-1 rounded-lg">พากย์ไทย</p>
                                        </div>
                                    ) : (
                                        <div className="absolute top-1 right-1 text-white text-xs font-medium px-2 py-1 rounded z-10">
                                            <p className="bg-red-500/80 p-1 rounded-lg">ซับไทย</p>
                                        </div>
                                    )
                                }
                                {
                                    serie.view_count ? (
                                        <div className="absolute top-1 left-1 text-white text-xs font-medium px-2 py-1 rounded z-10">
                                            <p className="bg-pink-500/80 p-1 rounded-lg">ยอดเข้าชม {
                                                parseFloat(`${serie.view_count}`).toLocaleString('en-US', {
                                                    maximumFractionDigits: 0
                                                })
                                            }</p>
                                        </div>
                                    ) : null
                                }
                            </div>
                            <div className="flex flex-col justify-between gap-1">
                                <p className="font-light text-center text-sm">
                                    {
                                        serie.title
                                            .replace(/\(พากย์ไทย\)/g, "")
                                    }
                                </p>
                                {
                                    serie.total_episodes && serie.total_episodes > 0 && <span className="inline-block text-xs bg-card-theme px-1 py-[2px] rounded border border-theme">
                                        มี {
                                            serie.total_episodes 
                                            ? serie.total_episodes 
                                            : (serie.episodes?.length || "0")
                                        } ตอน
                                    </span>
                                }
                            </div>
                        </Link>
                    ))
                }
            </div>
            <div>
                <Pagination
                    currentPage={page}
                    currentPerPage={limit}
                    totalPages={Math.ceil(series.length / limit)}
                    setCurrentPage={setPage}
                    setCurrentPerPage={setLimit}
                />
            </div>
        </div>
    );
}
