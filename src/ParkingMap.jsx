import { useState } from 'react'
import { Card } from '@radix-ui/themes'
import { ArrowDown, Footprints, MapPin } from 'lucide-react'

export default function ParkingMap({ trip, lots = trip.lots }) {
  const [selectedPin, setSelectedPin] = useState('destination')
  const lot = lots.find(option => option.mapLabel === selectedPin)
  const isDestination = selectedPin === 'destination'

  function showOption() {
    const heading = document.getElementById(`parking-option-${selectedPin}`)
    heading?.focus({ preventScroll: true })
    heading?.scrollIntoView({ block: 'start' })
  }

  return (
    <section aria-labelledby="parking-map-title" className="mb-5">
      <Card className="vm-card">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-x-4 gap-y-1.5">
          <h2 id="parking-map-title" className="text-lg font-extrabold tracking-tight">Mapa das opções</h2>
          <span className="vm-badge">Ilustrativo · sem escala</span>
        </div>
        <p className="mb-3 text-sm leading-relaxed text-muted">Toque em um estacionamento para ver o tempo estimado a pé.</p>

        <div className="grid gap-3 sm:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
          <div className="parking-map" role="group" aria-label="Pontos do mapa ilustrativo">
            <div className="parking-map-park" aria-hidden="true" />
            <div className="parking-map-avenue" aria-hidden="true" />
            {lot && <span className={`parking-map-path parking-map-path--${lot.mapLabel}`} aria-hidden="true" />}

            <button type="button" className="parking-pin parking-pin--destination"
              aria-label={`Destino em ${trip.destination.name}`} aria-pressed={isDestination} onClick={() => setSelectedPin('destination')}>
              <MapPin size={20} aria-hidden="true" />
            </button>
            {lots.map(option => (
              <button key={option.mapLabel} type="button" className={`parking-pin parking-pin--${option.mapLabel}`}
                aria-label={`Opção ${option.mapLabel}: ${option.name}`} aria-pressed={selectedPin === option.mapLabel}
                onClick={() => setSelectedPin(option.mapLabel)}>
                {option.mapLabel}
              </button>
            ))}
            <span className="parking-map-destination-label" aria-hidden="true">Destino</span>
            <span className="parking-map-area" aria-hidden="true">{trip.destination.name}</span>
          </div>

          <div className="flex min-h-24 flex-col justify-center rounded-2xl bg-mist px-4 py-3.5">
            <div aria-live="polite" aria-atomic="true">
              <p className="flex items-center gap-2 text-xs font-extrabold text-pine">
                {lot ? <Footprints size={16} aria-hidden="true" /> : <MapPin size={16} aria-hidden="true" />}
                {lot ? `Opção ${lot.mapLabel} · ${lot.walkMinutes} min a pé` : 'Seu destino'}
              </p>
              <p className="mt-1 text-sm leading-tight font-extrabold">{lot?.name ?? trip.destination.street}</p>
              {lot && <p className="mt-1 text-sm font-semibold text-muted">{lot.price} por {trip.duration}</p>}
            </div>
            {lot && (
              <button type="button" onClick={showOption} className="mt-1 inline-flex min-h-11 self-start items-center gap-2 rounded-md text-sm font-extrabold text-pine hover:underline">
                Ver opção {lot.mapLabel} <ArrowDown size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </Card>
    </section>
  )
}
