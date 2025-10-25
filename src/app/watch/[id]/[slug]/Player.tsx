'use client'

import { useEffect, useState, useRef } from "react"
import VideoPlayer from "@/components/player"

interface PropsType {
    series: SeriesListType
    ep: number
    handleChangeEp: (ep: number) => void
}

const STORAGE_KEY = "watch-progress"

const Player = ({ series, ep, handleChangeEp }: PropsType) => {
    const [title, setVideoTitle] = useState<string>("")
    const [videoUrl, setVideoUrl] = useState<string | null>(null)
    const [nextVideoUrl, setNextVideoUrl] = useState<string | null>(null)
    const [startTime, setStartTime] = useState<number>(0)
    const intervalRef = useRef<NodeJS.Timeout | null>(null)

    // โหลดวิดีโอและตำแหน่งล่าสุด
    useEffect(() => {
        if (!ep || !series.episodes) return

        const allEpisodes = series.episodes
        const currentEpisode = allEpisodes.find(e => e.episode === ep)

        if (currentEpisode) {
            setVideoTitle(series.title)
            setVideoUrl(currentEpisode.url)

            const nextEpisode = allEpisodes.find(e => e.episode === ep + 1)
            setNextVideoUrl(nextEpisode ? nextEpisode.url : null)
        }

        // โหลด progress จาก localStorage
        try {
            const saved = localStorage.getItem(STORAGE_KEY)
            if (saved) {
                const progress = JSON.parse(saved)
                const savedTime = progress?.[series.id]?.[ep]
                if (savedTime) {
                    setStartTime(savedTime)
                } else {
                    setStartTime(0)
                }
            }
        } catch (err) {
            console.error("Error loading progress:", err)
        }
    }, [ep, series])

    // ฟังก์ชันบันทึกเวลาปัจจุบันของการดู
    const saveProgress = (time: number) => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY)
            const progress = saved ? JSON.parse(saved) : {}
            if (!progress[series.id]) progress[series.id] = {}
            progress[series.id][ep] = time
            localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
        } catch (err) {
            console.error("Error saving progress:", err)
        }
    }

    // เริ่มจับเวลาอัปเดต progress ทุก 5 วินาที
    useEffect(() => {
        if (!videoUrl) return
        if (intervalRef.current) clearInterval(intervalRef.current)

        intervalRef.current = setInterval(() => {
            const videoEl = document.querySelector("video") as HTMLVideoElement | null
            if (videoEl) {
                saveProgress(videoEl.currentTime)
            }
        }, 5000)

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current)
        }
    }, [videoUrl])

    const handleNextEpisode = () => {
        if (!nextVideoUrl) return
        saveProgress(0) // reset progress for next ep
        handleChangeEp(ep + 1)
    }

    if (!videoUrl) {
        return <p className="text-white">Not found video</p>
    }

    return (
        <VideoPlayer
            title={title}
            episode={ep.toString()}
            src={videoUrl}
            poster=""
            captions={[]}
            startTime={startTime}
            className="w-auto h-full max-h-[80vh] object-contain"
            initialMuted={false}
            pipEnabled={true}
            onEnd={handleNextEpisode}
        />
    )
}

export default Player;