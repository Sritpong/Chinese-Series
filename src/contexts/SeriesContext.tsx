'use client'
import { createContext, FC, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { ApiService } from '../services/api.service';

export interface ISeriesContextProps {
    series: SeriesListType[];
    loadingSeries: boolean;
}

const SeriesContext = createContext<ISeriesContextProps>({} as ISeriesContextProps);
interface ISeriesContextProviderProps {
    children: ReactNode;
}

export const SeriesContextProvider: FC<ISeriesContextProviderProps> = ({ children }) => {
    const [loadingSeries, setLoadingSeries] = useState<boolean>(false);
    const [series, setSeries] = useState<SeriesListType[]>([]);

    useEffect(() => {
        (async () => {
            if(loadingSeries) return;

            setLoadingSeries(true);
            try {
                const service = new ApiService();
                const requestGetSeries = await service.getSeries();
                const response = requestGetSeries.data;

                if(response.status != "0") return;
                const tmpSeries: SeriesListType[] = response.data.sort((a: SeriesListType, b: SeriesListType) => b.id-a.id);
                setSeries(tmpSeries);
            } catch (err) {
                console.log(err);
            }
            finally {
                setLoadingSeries(false);
            }
        })();
    }, []);

    const value = useMemo(
        () => ({
            series,
            loadingSeries
        }),
        [series, loadingSeries]
    );
    return <SeriesContext.Provider value={value}>{children}</SeriesContext.Provider>;
};

export const useSeriesContext = () => {
    const context = useContext(SeriesContext);
    return context;
}

export default SeriesContext;
