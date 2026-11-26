import { useId, useState } from 'react'
import { ChevronDown, ExternalLink, Navigation } from 'lucide-react'
import { Action } from './ui.jsx'

export default function RouteAction({ street, chooseApp = false }) {
  const [expanded, setExpanded] = useState(false)
  const id = useId()
  const destination = `${street}, Fortaleza, CE`
  const encodedDestination = encodeURIComponent(destination)
  const google = `https://www.google.com/maps/dir/?api=1&destination=${encodedDestination}&travelmode=driving`
  const isAndroid = /Android/i.test(navigator.userAgent)
  const isApple = /iPhone|iPad|Macintosh/i.test(navigator.userAgent)
  const external = { target: '_blank', rel: 'noopener noreferrer' }

  return (
    <div className="mt-4 grid gap-2 border-t border-line pt-4">
      {chooseApp ? (
        <>
          <Action appearance="secondary" onClick={() => setExpanded(open => !open)}
            aria-expanded={expanded} aria-controls={`${id}-apps`} aria-describedby={`${id}-note`}>
            <Navigation size={18} aria-hidden="true" /> Abrir rota <ChevronDown size={16} aria-hidden="true" />
          </Action>
          <div id={`${id}-apps`} hidden={!expanded}>
            <div className="grid gap-2 rounded-xl border border-line bg-white p-3">
              <p className="text-sm font-bold">Escolha um app de mapas</p>
              {isAndroid && <Action appearance="secondary" href={`geo:0,0?q=${encodedDestination}`}>App de mapas do celular</Action>}
              <Action appearance="secondary" href={google} {...external}>Google Maps</Action>
              <Action appearance="secondary" href={`https://www.waze.com/ul?q=${encodedDestination}&navigate=yes`} {...external}>Waze</Action>
              {isApple && <Action appearance="secondary" href={`https://maps.apple.com/?daddr=${encodedDestination}&dirflg=d`} {...external}>Apple Maps</Action>}
            </div>
          </div>
        </>
      ) : (
        <Action href={google} appearance="secondary" {...external} aria-describedby={`${id}-note`}>
          <Navigation size={18} aria-hidden="true" /> Abrir rota no Google Maps
          <ExternalLink size={15} aria-hidden="true" />
        </Action>
      )}
      <p id={`${id}-note`} className="text-xs leading-relaxed font-semibold text-muted">
        A rota termina na rua indicada.
      </p>
    </div>
  )
}
