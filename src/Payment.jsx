import { useState } from 'react'
import { Card } from '@radix-ui/themes'
import { CreditCard, FlaskConical, ScanLine } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { paymentMethods } from './demoReservation.js'
import { fortalezaNow } from './trip.js'
import { Action, BackLink, PageTitle } from './ui.jsx'

export default function Payment({ reservation, trip, onPay }) {
  const [method, setMethod] = useState(reservation.payment?.method ?? 'pix')
  const lot = trip.lots.find(option => option.reservable)
  const declined = reservation.payment?.status === 'declined'

  return (
    <section className="mx-auto max-w-xl">
      <BackLink to="/reserva">Voltar à reserva</BackLink>
      <PageTitle>Pagamento</PageTitle>
      <p className="mt-2 text-sm font-semibold text-muted">
        Conclua até {fortalezaNow(reservation.expiresAt).time} para confirmar a vaga.
      </p>

      <div className="mt-5 grid gap-4">
        <Card className="vm-card">
          <p className="text-sm font-extrabold">{lot.name}</p>
          <p className="mt-1 text-sm text-muted">{trip.date} · {trip.period}</p>
          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-t border-line pt-3">
            <span className="text-sm font-bold text-muted">Total por {trip.duration}</span>
            <strong className="text-2xl font-extrabold">{lot.price}</strong>
          </div>
        </Card>

        <Card className="vm-card">
          <form onSubmit={event => { event.preventDefault(); onPay(method, true) }} className="grid gap-4">
            <fieldset>
              <legend className="mb-3 text-lg font-extrabold tracking-tight">Forma de pagamento</legend>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(paymentMethods).map(([id, label]) => {
                  const Icon = id === 'pix' ? ScanLine : CreditCard
                  return (
                    <label key={id} className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line px-2 py-2 text-center text-sm font-extrabold has-checked:border-pine has-checked:bg-mist has-focus-visible:outline-2 has-focus-visible:outline-pine">
                      <input type="radio" name="payment-method" value={id} checked={method === id} onChange={() => setMethod(id)} className="sr-only" />
                      <Icon size={18} className="shrink-0 text-pine" aria-hidden="true" /> {label}
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <div className="rounded-xl bg-mist p-3.5 text-center text-sm text-pine">
              {method === 'pix' ? (
                <>
                  <QRCodeSVG value="VAGA MARCADA — PIX FICTICIO" title="QR Code fictício do Pix de teste" size={112} marginSize={4} className="mx-auto rounded-md" />
                  <p className="mt-2 font-semibold">QR Code ilustrativo, sem dados para transferência.</p>
                </>
              ) : (
                <>
                  <p className="font-extrabold">Cartão fictício · final 4242</p>
                  <p className="mt-1 font-semibold">Dados de teste já preenchidos para a simulação.</p>
                </>
              )}
            </div>

            {declined && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-900">
                Pagamento recusado na simulação. Tente novamente ou escolha outra forma de pagamento.
              </p>
            )}
            <p className="flex items-start gap-2 text-sm font-semibold leading-relaxed text-muted">
              <FlaskConical size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
              Pagamento fictício. Nenhum valor será cobrado.
            </p>
            <div className="grid gap-2">
              <Action type="submit">Simular pagamento de {lot.price}</Action>
              <Action appearance="secondary" onClick={() => onPay(method, false)}>Simular pagamento recusado</Action>
            </div>
          </form>
        </Card>
      </div>
    </section>
  )
}
