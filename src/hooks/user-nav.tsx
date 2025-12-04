import { useParams, usePathname } from 'next/navigation'

export const usePaths = () => {
    const pathname = usePathname()
    const params = useParams()
    
    // Extraire la page actuelle de l'URL
    const segments = pathname.split('/').filter(segment => segment !== '')
    
    // Si nous sommes sur /dashboard, la page est "home"
    // Si nous sommes sur /dashboard/slug/autre, la page est "autre"
    let page = 'home'
    
    if (segments.length >= 3) {
        page = segments[2]
    } else if (segments.length === 2) {
        // Pour /dashboard/slug, on considère qu'on est sur home
        page = 'home'
    }
    
    return {
        page,
        slug: params.slug as string || 'dashboard'
    }
}