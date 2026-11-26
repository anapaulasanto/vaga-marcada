export default function LotRules({ lot }) {
  return (
    <details className="mt-3 rounded-xl border border-line bg-[#f8faf7] px-3">
      <summary className="min-h-11 cursor-pointer rounded-lg py-3 text-sm font-extrabold text-pine">
        Horários, acesso e regras
      </summary>
      <dl className="grid gap-2 border-t border-line py-3 text-sm">
        <div className="flex flex-wrap justify-between gap-x-3">
          <dt className="text-muted">Funcionamento diário</dt><dd className="font-bold">{lot.hoursLabel}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-3">
          <dt className="text-muted">Hora adicional</dt><dd className="font-bold">{lot.hourlyPrice}</dd>
        </div>
        {lot.reservable && (
          <div className="flex flex-wrap justify-between gap-x-3">
            <dt className="text-muted">Tolerância de chegada</dt><dd className="font-bold">{lot.graceMinutes} min</dd>
          </div>
        )}
        <div className="flex flex-wrap justify-between gap-x-3">
          <dt className="text-muted">Altura máxima</dt><dd className="font-bold">{lot.clearance}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-3">
          <dt className="text-muted">Acesso de pedestres</dt><dd className="font-bold">{lot.stepFree ? 'Sem degraus' : 'Com degraus'}</dd>
        </div>
      </dl>
    </details>
  )
}
