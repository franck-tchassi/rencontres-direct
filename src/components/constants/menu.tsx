import { 
  IconLayoutDashboard, 
  IconUserPlus, 
  IconStar, 
  IconBuilding, 
  IconFiles,
  IconVideo,
  IconRobot,
  IconAd
} from '@tabler/icons-react'
import { v4 as uuid } from 'uuid'

type FieldProps = {
    label: string
    id: string
}

type SideBarProps = {
    icon: React.ReactNode
    hasSubmenu?: boolean
} & FieldProps 

export const SIDEBAR_MENU: SideBarProps[] = [
    {
        id: uuid(),
        label: 'home',
        icon: <IconLayoutDashboard size={20} />
    },
    {
        id: uuid(),
        label: 'établissements',
        icon: <IconBuilding size={20} />
    },
    {
        id: uuid(),
        label: 'contenu',
        icon: <IconFiles size={20} />,
        hasSubmenu: true
    },
    {
        id: uuid(),
        label: 'videos-ia',
        icon: <IconVideo size={20} />,
        hasSubmenu: true
    },
    {
        id: uuid(),
        label: 'leads',
        icon: <IconUserPlus size={20} />
    },
    {
        id: uuid(),
        label: 'avis',
        icon: <IconStar size={20} />
    },
]