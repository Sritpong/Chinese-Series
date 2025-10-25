'use client'
import { createContext, useContext, useState, ReactNode, useMemo, FC } from 'react'

export interface IASideContextProps {
    showASideDesktop: boolean,
    setShowASideDesktop: (state: boolean) => void;
    showASideMobile: boolean,
    setShowASideMobile: (state: boolean) => void;
}

const ASideContext = createContext<IASideContextProps>({} as IASideContextProps);
interface IASideContextProviderProps {
    children: ReactNode;
}

export const ASideContextProvider: FC<IASideContextProviderProps> = ({ children }: { children: ReactNode }) => {
    const [showASideDesktop, setShowASideDesktop] = useState<boolean>(true);
    const [showASideMobile, setShowASideMobile] = useState<boolean>(false);

    const value = useMemo(
        () => ({
            showASideDesktop,
            setShowASideDesktop,
            showASideMobile,
            setShowASideMobile
        }),
        [showASideDesktop, showASideMobile]
    );
    return <ASideContext.Provider value={value}>{children}</ASideContext.Provider>;
};

export const useASideContext = () => {
    const context = useContext(ASideContext);
    return context;
}

export default ASideContext;
