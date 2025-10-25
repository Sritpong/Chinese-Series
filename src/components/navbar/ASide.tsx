'use client'
import Link from "next/link";
import { useASideContext } from "./../../contexts/ASideContext";
import { FaCircleUser } from "react-icons/fa6";
import { ListMenuASide } from "./menu";

const ASideNavbar = () => {
    const {
        showASideDesktop,
        showASideMobile,
        setShowASideDesktop,
        setShowASideMobile
    } = useASideContext();

    return (
        <div
            className={`
                fixed sm:hidden z-20 bg-card-theme
                w-full overflow-scroll
                ${showASideMobile ? "max-w-[100%]" : "max-w-0"}
                sm:max-w-[25%]
                md:max-w-[22%]
                lg:max-w-[15%]
                transition-all duration-300
                top-[72px] bottom-0
                overflow-y-auto
            `}
        >
            <aside className="flex flex-col p-3 font-light h-full">
                <div className="flex flex-col gap-1 overflow-auto">
                    {
                        ListMenuASide.map((element, index) => (
                            <Link href={element.to} key={`aside-menu-${index}`} onClick={() => setShowASideMobile(false)}>
                                <div className={`
                                    flex gap-2 items-center bg-gray-0 hover:bg-[#000000]/20 p-2 rounded cursor-pointer
                                    transition-all duration-[.2s]    
                                `}>
                                    <p>
                                        <element.icon className={element?.color ? `text-${element?.color}` : ""} />
                                    </p>
                                    <p className={element?.color ? `text-${element?.color}` : ""}>
                                        {element.name}
                                    </p>
                                </div>
                            </Link>
                        ))
                    }
                </div>
            </aside>
        </div>
    )
}

export default ASideNavbar;