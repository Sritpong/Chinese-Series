'use client'

import { useState, useEffect } from 'react'
import Player from './Player'

interface WatchPlayerProps {
    serieData: SeriesListType
}

export default function WatchPlayerClient({ serieData }: WatchPlayerProps) {
    const [selectedEp, setSelectedEp] = useState(1)
    const STORAGE_KEY = 'watch-history'

    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY)
            if (saved) {
                const parsed = JSON.parse(saved)
                if (parsed[serieData.id]) {
                    setSelectedEp(parsed[serieData.id])
                }
            }
        } catch (err) {
            console.error('Error parsing watch history:', err)
        }
    }, [serieData.id])

    const handleChangeEp = (ep: number) => {
        setSelectedEp(ep)
        try {
            const saved = localStorage.getItem(STORAGE_KEY)
            const history = saved ? JSON.parse(saved) : {}
            history[serieData.id] = ep
            localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
        } catch (err) {
            console.error('Error saving watch history:', err)
        }
    }

    return (
        <div className="flex flex-col gap-2 mt-4">
            <div className="flex justify-end">
                <select
                    className="border rounded-md px-3 py-1 text-sm"
                    onChange={(e) => handleChangeEp(Number(e.target.value))}
                    value={selectedEp}
                >
                    {serieData.episodes?.map((_e, index) => (
                        <option key={`ep-${index + 1}-${serieData.title}`} value={index + 1}>
                            ตอนที่ {index + 1}
                        </option>
                    ))}
                </select>
            </div>

            {serieData.episodes?.find((e) => e.episode === selectedEp) && (
                <Player
                    series={serieData}
                    ep={selectedEp}
                    handleChangeEp={handleChangeEp}
                />
            )}
        </div>
    )
}
