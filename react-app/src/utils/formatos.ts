const digitos = (valor: string) => valor.replace(/\D/g, '')

/** "10744232" → "10744-232". Se não tiver 8 números, devolve como veio. */
export function formatarCep(cep: string) {
  const d = digitos(cep)
  return d.length === 8 ? `${d.slice(0, 5)}-${d.slice(5)}` : cep
}

/** "15996289226" → "(15) 99628-9226"; "1533334444" → "(15) 3333-4444". */
export function formatarTelefone(telefone: string) {
  const d = digitos(telefone)
  if (d.length !== 10 && d.length !== 11) return telefone
  const meio = d.length - 4
  return `(${d.slice(0, 2)}) ${d.slice(2, meio)}-${d.slice(meio)}`
}
