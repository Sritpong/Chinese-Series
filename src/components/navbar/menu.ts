import { FiHome } from "react-icons/fi";
import { FaRegCreditCard } from "react-icons/fa6";
import { PiSignOut } from "react-icons/pi";
import { IconType } from "react-icons";

type ListMenuASideType = {
    to: string,
    icon: IconType,
    name: string,
    color?: string
}

export const ListMenuASide: ListMenuASideType[] = [
    {
        to: "/",
        icon: FiHome,
        name: "หน้าแรก"
    },
]