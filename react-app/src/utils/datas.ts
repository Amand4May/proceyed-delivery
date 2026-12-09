const formatador = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
})

/** "2026-12-03T19:42:00-03:00" → "03/12/2026, 19:42" */
export function formatarData(iso: string) {
  return formatador.format(new Date(iso))
}
