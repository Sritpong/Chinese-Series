type SeriesListType = {
    id: number,
    title: string,
    description: string,
    episodes?: {
        episode: string | number,
        url: string
    }[],
    total_episodes?: number,
    poster: string | null,
    view_count?: number
}