'use client'
import { SlMenu } from "react-icons/sl";
import { IoClose } from "react-icons/io5";
import { useASideContext } from "./../../contexts/ASideContext";
import { ListMenuASide } from "./menu";
import Link from "next/link";
import { SunIcon, MoonIcon } from '@heroicons/react/24/solid';
import { useTheme } from "@/contexts/ThemeContext";

const SlMenuIcon = SlMenu as unknown as React.FC;
const CloseIcon = IoClose as unknown as React.FC;

const Navbar = () => {
    const { showASideMobile, setShowASideMobile } = useASideContext();
    const { theme, toggleTheme } = useTheme();

    return (
        <div className="fixed w-full bg-card-theme p-4 z-50 shadow-lg border border-theme">
            <div className="flex justify-between">
                <div className="flex gap-5 h-full flex items-center">
                    <div className="block sm:hidden h-full">
                        <button
                            type="button"
                            className="bg-card-theme border border-theme text-sm p-3 rounded-lg transition-all duration-300"
                            onClick={() => setShowASideMobile(!showASideMobile)}
                        >
                            {
                                !showASideMobile ? <SlMenuIcon /> : <CloseIcon />
                            }
                        </button>
                    </div>
                    <div className="hover:scale-105 transition-all duration-[.2s]">
                        <Link href="/" className="font-bold">
                            {/* <img src={LogoBlackText} alt="navbar-logo" className="max-h-[25px]" /> */}
                            JEKSERIES
                        </Link>
                    </div>
                    <div className="hidden sm:block">
                        <div className="flex">
                            {
                                ListMenuASide.map((item, idx) => (
                                    <Link href={item.to} key={`sub-item-${idx}`}>
                                        {item.name}
                                    </Link>
                                ))
                            }
                        </div>
                    </div>
                </div>
                <div className="flex justify-center items-center">
                    <button
                        onClick={toggleTheme}
                        className="cursor-pointer p-1 rounded bg-card-theme border border-theme shadow"
                    >
                        {
                            theme === 'dark' ? (
                                <SunIcon className="w-4 h-4" />
                            ) : (
                                <MoonIcon className="w-4 h-4" />
                            )
                        }
                    </button>
                </div>
            </div>
        </div>
    )
}

export default Navbar;