import { useState } from 'react'
import { Badge, Card } from '@radix-ui/themes'
import { ArrowRight, CalendarCheck, Clock3, Footprints, List, Map, MapPin, Ticket } from 'lucide-react'
import LotRules from './LotRules.jsx'
import ParkingMap from './ParkingMap.jsx'
import { Action, BackLink, PageTitle } from './ui.jsx'

export default function ParkingOptions({ trip, onSelect, hasReservation, reservationMatchesSearch, bookingClosed }) {
  const [order, setOrder] = useState('walking')
  const [showMap, setShowMap] = useState(false)
  const lots = [...trip.lots]
    .sort((a, b) => Number(b.openForTrip) - Number(a.openForTrip) ||
      (order === 'price' ? a.priceCents - b.priceCents : a.walkMinutes - b.walkMinutes))

  return (
    <section className="mx-auto max-w-4xl">
      <BackLink to="/">Alterar busca</BackLink>
      <PageTitle>Escolha onde estacionar</PageTitle>

      <div className="my-5 grid gap-2 rounded-2xl bg-mist px-4 py-3.5 text-sm font-bold text-pine sm:my-6">
        <p className="flex items-start gap-2">
          <MapPin size={18} aria-hidden="true" className="shrink-0" />
          <span>{trip.destination.name} · {trip.destination.street}</span>
        </p>
        {trip.planning && <p className="pl-[26px] text-xs font-semibold">Compromisso às {trip.planning.time} · {trip.planning.buffer} min de folga além da caminhada</p>}
        <p className="flex items-start gap-2">
          <Clock3 size={18} aria-hidden="true" className="shrink-0" />
          <span>{trip.date} · {trip.period}</span>
        </p>
      </div>
      {hasReservation && !reservationMatchesSearch && (
        <p className="mb-4 rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold leading-relaxed text-muted">
          Você tem uma reserva em outro local ou período. Consulte ou cancele essa reserva antes de solicitar outra.
        </p>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-line bg-white p-3">
        <label className="grid grow gap-1 text-xs font-extrabold">
          Ordenar por
          <select className="trip-input" value={order} onChange={event => setOrder(event.target.value)}>
            <option value="walking">Menor caminhada</option>
            <option value="price">Menor preço</option>
          </select>
        </label>
        <button type="button" aria-expanded={showMap} onClick={() => setShowMap(visible => !visible)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3 text-sm font-extrabold text-pine hover:bg-mist">
          {showMap ? <List size={17} aria-hidden="true" /> : <Map size={17} aria-hidden="true" />}
          {showMap ? 'Ocultar mapa' : 'Ver no mapa'}
        </button>
      </div>
      <p role="status" className="mb-3 text-sm font-bold text-muted">{lots.length === 1 ? '1 opção' : `${lots.length} opções`}</p>

      {showMap && <ParkingMap key={trip.destination.id} trip={trip} />}

      <div className="grid gap-4 md:grid-cols-2">
        {lots.map((lot) => {
          const ModeIcon = lot.reservable ? CalendarCheck : Clock3
          const ActionIcon = lot.reservable ? Ticket : ArrowRight
          const actionLabel = lot.reservable
            ? (hasReservation ? (reservationMatchesSearch ? 'Acompanhar minha reserva' : 'Ver reserva existente') : 'Solicitar reserva')
            : 'Ver como chegar'

          const reservationWindowClosed = lot.reservable && bookingClosed && !hasReservation
          return (
            <article key={lot.name}>
              <Card className={`vm-card flex h-full flex-col ${lot.reservable ? 'vm-card--reservable' : ''}`}>
                <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <span className="icon-tile size-8 sm:size-10">
                      <span className="font-extrabold" aria-hidden="true">{lot.mapLabel}</span>
                    </span>
                    <h2 id={`parking-option-${lot.mapLabel}`} tabIndex={-1} className="scroll-mt-5 rounded-sm text-base leading-tight font-extrabold tracking-tight sm:text-lg">
                      <span className="sr-only">Opção {lot.mapLabel}: </span>{lot.name}
                    </h2>
                  </div>
                  <div className="text-right">
                    <strong className="block text-[clamp(1.25rem,5.5vw,1.65rem)] leading-tight font-extrabold tracking-[-.045em]">{lot.price}</strong>
                    <span className="text-xs font-semibold text-muted">total por {trip.duration}</span>
                  </div>
                </div>

                <Badge color={lot.reservable ? 'grass' : undefined} className="vm-badge self-start">
                  <ModeIcon size={14} aria-hidden="true" />
                  {!lot.openForTrip ? 'Fechado neste período' : reservationWindowClosed ? 'Prazo de reserva encerrado' : lot.reservable ? 'Reserva sujeita a aceite' : 'Por ordem de chegada'}
                </Badge>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  {!lot.openForTrip ? 'O horário de funcionamento não cobre toda a permanência.'
                    : reservationWindowClosed ? 'Atualize o horário para solicitar uma reserva.'
                    : lot.reservable
                    ? 'Após o aceite, conclua o pagamento de teste para confirmar a vaga.'
                    : 'Disponibilidade não informada. Consulte o atendente ao chegar.'}
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm font-bold text-pine">
                  <Footprints size={16} aria-hidden="true" /> {lot.walkMinutes} min a pé do destino
                </p>
                <LotRules lot={lot} />

                <div className="mt-auto pt-4">
                  {lot.openForTrip && !reservationWindowClosed ? (
                    <Action appearance={lot.reservable ? 'primary' : 'secondary'} onClick={() => onSelect(lot)}>
                      {actionLabel}
                      <ActionIcon size={18} aria-hidden="true" />
                    </Action>
                  ) : <Action to="/" appearance="secondary">Ajustar horário</Action>}
                </div>
              </Card>
            </article>
          )
        })}
      </div>
    </section>
  )
}
