import { useState } from 'react'
import { Card } from '@radix-ui/themes'
import { CircleCheck, CircleHelp, Download, FlaskConical, Hourglass, RotateCcw } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import ParkingDetails from './ParkingDetails.jsx'
import RouteAction from './RouteAction.jsx'
import { isActive, paymentMethods } from './demoReservation.js'
import { describeTrip, durations, formatPrice, fortalezaNow, isPast, shiftTime } from './trip.js'
import { Action, BackLink, PageTitle } from './ui.jsx'

const copy = {
  pending: ['Aguardando confirmação', 'Sua vaga ainda não está guardada. Aguarde o aceite do estacionamento.'],
  awaiting_payment: ['Pagamento pendente', 'O estacionamento aceitou o pedido. Conclua o pagamento de teste para confirmar a vaga.'],
  confirmed: ['Vaga confirmada', 'Sua vaga está guardada para o período escolhido.'],
  declined: ['Pedido recusado', 'O estacionamento recusou o pedido. Você pode escolher outra opção.'],
  expired: ['Pedido expirado', 'O aceite não chegou dentro do prazo. Você pode buscar outra vaga.'],
  payment_expired: ['Prazo de pagamento encerrado', 'O período para pagar terminou. Volte às opções para solicitar outra vaga.'],
  cancelled: ['Reserva cancelada', 'A vaga foi liberada na demonstração. Você já pode buscar outra opção.'],
  ended: ['Período encerrado', 'O horário previsto de saída já passou. Você pode consultar o resumo ou iniciar outra busca.'],
}

function ArrivalPass({ reservation, trip, lot }) {
  const paid = reservation.payment?.status === 'approved' ? reservation.payment : null
  const receipt = [
    'VAGA MARCADA · COMPROVANTE DE DEMONSTRAÇÃO',
    lot.name,
    `Data e período: ${trip.date} · ${trip.period}`,
    `Total simulado: ${lot.price}`,
    ...(paid ? [`Pagamento simulado aprovado: ${paymentMethods[paid.method]} · ${formatPrice(paid.amountCents)}`] : []),
    `Endereço: ${trip.destination.street}, Fortaleza`,
    `Código para mostrar ao atendente: ${reservation.code}`,
    'Este comprovante pertence à demonstração.',
  ].join('\n')
  function saveReceipt() {
    const file = new Blob([receipt], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = `vaga-marcada-${reservation.code}.txt`
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 30000)
  }

  return (
    <Card className="vm-card vm-card--arrival">
      {paid && <p className="mb-3 text-sm font-extrabold text-pine">Pagamento simulado aprovado · {paymentMethods[paid.method]}</p>}
      <div className="arrival-ticket">
        <h2 className="text-sm font-bold text-muted">Mostre este código ao atendente</h2>
        <QRCodeSVG value={reservation.code} title="QR Code fictício da reserva" size={116} marginSize={4} className="mx-auto mt-2 rounded-lg border border-line" />
        <strong className="mt-1 block break-all font-mono text-[clamp(1.35rem,6vw,2.4rem)] font-bold tracking-[.035em]">{reservation.code}</strong>
        <p className="mt-1 text-xs font-semibold text-muted">QR Code de demonstração</p>
      </div>
      <p className="mt-3 text-sm font-semibold text-muted">{trip.destination.street}</p>
      <RouteAction street={trip.destination.street} chooseApp />
      <div className="mt-3">
        <Action onClick={saveReceipt} appearance="secondary">
          <Download size={18} aria-hidden="true" /> Salvar comprovante
        </Action>
        <p className="mt-1.5 text-xs font-semibold text-muted">Salve o arquivo para conferir o código mesmo sem internet.</p>
        <details className="mt-2">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold text-pine">Ver comprovante em texto</summary>
          <textarea className="trip-input h-36 text-sm" aria-label="Comprovante de demonstração em texto" value={receipt} readOnly />
        </details>
      </div>
    </Card>
  )
}

export default function Reservation({ reservation, trip, hasSearch, onStatus, onExtend, onAlternatives, onRestart }) {
  const [panel, setPanel] = useState(null)
  const [notice, setNotice] = useState('')
  const { status } = reservation
  const [title, subtitle] = copy[status]
  const lot = trip.lots.find(lot => lot.reservable)
  const pending = status === 'pending'
  const waitingPayment = status === 'awaiting_payment'
  const confirmed = status === 'confirmed'
  const active = isActive(reservation)
  const paid = reservation.payment?.status === 'approved' ? reservation.payment : null
  const StatusIcon = confirmed ? CircleCheck : active ? Hourglass : CircleHelp
  const lateUntil = shiftTime(reservation.trip.date, reservation.trip.time, lot.graceMinutes)
  const nextHours = reservation.trip.hours + 1
  const extendedTrip = panel === 'extend' && durations.includes(nextHours)
    ? describeTrip({ ...reservation.trip, hours: nextHours })
    : null
  const canExtend = extendedTrip?.lots.some(option => option.reservable && option.openForTrip)

  function changeStatus(next) {
    setPanel(null)
    setNotice('')
    onStatus(next)
  }

  function extend() {
    if (!canExtend) return
    onExtend(nextHours)
    setPanel(null)
    setNotice(paid
      ? 'Pagamento adicional simulado e período estendido. Salve o comprovante atualizado.'
      : 'Período estendido na demonstração. Salve o comprovante atualizado.')
  }

  return (
    <section className="mx-auto max-w-xl">
      <BackLink to={hasSearch ? '/opcoes' : '/'}>{hasSearch ? 'Voltar às opções' : 'Voltar ao início'}</BackLink>
      <div className={`reservation-status ${confirmed ? 'reservation-status--confirmed' : ''}`}>
        <span className="status-icon mb-3"><StatusIcon size={24} aria-hidden="true" /></span>
        <p className="mb-1 text-xs font-extrabold uppercase tracking-wide">Minha vaga</p>
        <PageTitle>{title}</PageTitle>
        <p className="mt-2 text-sm leading-relaxed font-semibold sm:text-base">{subtitle}</p>
        {pending && <p className="mt-2 text-sm font-bold">Prazo de resposta às {fortalezaNow(reservation.expiresAt).time}.</p>}
        {reservation.payment?.status === 'refunded' && (
          <p className="mt-2 text-sm font-bold">Estorno simulado de {formatPrice(reservation.payment.amountCents)}.</p>
        )}
      </div>

      <div className="mt-4 grid gap-4">
        {confirmed && <ArrivalPass reservation={reservation} trip={trip} lot={lot} />}
        {notice && <p role="status" className="rounded-xl bg-mist p-3 text-sm font-bold text-pine">{notice}</p>}
        <ParkingDetails trip={trip} lot={lot} />

        {waitingPayment && <Action to="/pagamento">Continuar para pagamento</Action>}
        {pending && (
          <div className="grid gap-2 rounded-2xl border border-dashed border-[#bbc7ba] bg-white/65 p-4">
            <h2 className="font-extrabold">Testar a resposta do estacionamento</h2>
            <p className="text-sm leading-relaxed text-muted">Estes botões simulam o que o estacionamento poderia responder.</p>
            <Action onClick={() => changeStatus('awaiting_payment')}><FlaskConical size={18} aria-hidden="true" /> Simular aceite do estacionamento</Action>
            <div className="grid gap-2 min-[430px]:grid-cols-2">
              <Action appearance="secondary" onClick={() => changeStatus('declined')}>Simular recusa</Action>
              <Action appearance="secondary" onClick={() => changeStatus('expired')}>Simular expiração</Action>
            </div>
          </div>
        )}

        {active && (
          <Card className="vm-card">
            <h2 className="text-lg font-extrabold">O plano mudou?</h2>
            <div className="mt-2 grid gap-2">
              {confirmed && (
                <>
                  <details className="rounded-xl border border-line bg-[#f8faf7] px-3">
                    <summary className="min-h-11 cursor-pointer py-3 text-sm font-extrabold text-pine">Estou atrasado</summary>
                    <p className="pb-2 text-sm text-muted">
                      {isPast(lateUntil.date, lateUntil.time)
                        ? 'A tolerância de chegada já passou. Confira outra opção antes de ir ao estacionamento.'
                        : `Você pode chegar até ${lateUntil.time}${lateUntil.date !== reservation.trip.date ? ' do dia seguinte' : ''} (tolerância de ${lot.graceMinutes} min). O horário de saída continua o mesmo.`}
                    </p>
                    <button type="button" onClick={onAlternatives} className="min-h-11 text-sm font-extrabold text-pine underline">Ver outra opção</button>
                  </details>
                  <details className="rounded-xl border border-line bg-[#f8faf7] px-3">
                    <summary className="min-h-11 cursor-pointer py-3 text-sm font-extrabold text-pine">Não consegui entrar</summary>
                    <p className="pb-2 text-sm text-muted">Confira o endereço e mostre o código ao atendente. Se precisar, consulte outra opção.</p>
                    <button type="button" onClick={onAlternatives} className="min-h-11 text-sm font-extrabold text-pine underline">Ver outra opção</button>
                  </details>
                  <Action appearance="secondary" aria-expanded={panel === 'extend'} onClick={() => setPanel(current => current === 'extend' ? null : 'extend')}>Preciso de mais tempo</Action>
                  {panel === 'extend' && (
                    <div className="grid gap-2 rounded-xl bg-mist p-3 text-sm text-pine">
                      {canExtend ? (
                        <>
                          <p>Mais uma hora por <strong>{lot.hourlyPrice}</strong>. Novo período <strong>{extendedTrip.period}</strong>.</p>
                          {paid && <p>Forma de pagamento de teste: {paymentMethods[paid.method]}.</p>}
                          <Action onClick={extend}>{paid ? 'Simular pagamento da extensão' : 'Confirmar extensão simulada'}</Action>
                        </>
                      ) : <p role="status">A extensão está indisponível para este período na demonstração.</p>}
                    </div>
                  )}
                </>
              )}
              <Action appearance="quiet" aria-expanded={panel === 'cancel'} onClick={() => setPanel(current => current === 'cancel' ? null : 'cancel')}>Cancelar reserva</Action>
              {panel === 'cancel' && (
                <div className="grid gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
                  <p>{paid ? 'Ao confirmar, a vaga será liberada e o valor será estornado na simulação.' : 'Ao confirmar, a vaga será liberada na demonstração.'}</p>
                  <Action onClick={() => changeStatus('cancelled')}>Confirmar cancelamento</Action>
                  <Action appearance="secondary" onClick={() => setPanel(null)}>Manter reserva</Action>
                </div>
              )}
            </div>
          </Card>
        )}

        {(!active || pending) && <Action onClick={onAlternatives} appearance={active ? 'secondary' : 'primary'}>Ver outra opção</Action>}
        <Action appearance="quiet" onClick={onRestart}><RotateCcw size={17} aria-hidden="true" /> Reiniciar demonstração</Action>
      </div>
    </section>
  )
}
