/*
 * Baixa as fotos dos produtos do Unsplash e salva em public/images/produtos.
 * Cada foto sai em .webp, 800 × 600 (4:3) e até 80 KB (RNF-02).
 *
 * Uso (dentro de react-app):  node scripts/baixar-fotos.mjs
 * Não precisa de dependências: usa o fetch do Node e o redimensionamento do próprio Unsplash.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const PASTA = join(import.meta.dirname, '..', 'public', 'images', 'produtos')
const LIMITE = 80 * 1024

const FOTOS = [
  { arquivo: 'classico-da-brasa.webp', id: 'egC8A3EWFms' },
  { arquivo: 'brasa-bacon.webp', id: '88YAXjnpvrM' },
  { arquivo: 'duplo-carvao.webp', id: 'jh5XyK4Rr3Y' },
  { arquivo: 'smash-da-chapa.webp', id: 'sc5sTPMrVfk' },
  { arquivo: 'pimenta-mostarda.webp', id: '_qxbJUr9RqI' },
  { arquivo: 'verde-brasa.webp', id: 'uhgJYtrO3fY' },
  { arquivo: 'combo-classico.webp', id: 'cg39cG74kcg' },
  { arquivo: 'combo-dupla.webp', id: 'I0IXBZDEAHo' },
  { arquivo: 'fritas-rusticas.webp', id: 'VflFcUICykI' },
  { arquivo: 'onion-rings.webp', id: 'CJC8sLgahjw' },
  { arquivo: 'fritas-cheddar-e-bacon.webp', id: 'acx4iJr0mGA' },
  { arquivo: 'refrigerante-lata.webp', id: 'nZvTEtAc024' },
  { arquivo: 'limonada-da-casa.webp', id: 'p5EiqkBYIEE' },
  { arquivo: 'milkshake-de-doce-de-leite.webp', id: 'HKNvtYSZa7E' },
  { arquivo: 'brownie-na-chapa.webp', id: 'dKT6Q7q2UKs' },
  { arquivo: 'churros-recheados.webp', id: 'd8R6skOYHUU' },
]

/** Endereço da imagem original (o link de download do Unsplash redireciona para ele). */
async function enderecoOriginal(id) {
  const res = await fetch(`https://unsplash.com/photos/${id}/download?force=true`, {
    redirect: 'manual',
  })
  const destino = res.headers.get('location')
  if (destino) return destino
  if (res.ok) return res.url
  throw new Error(`download ${id}: HTTP ${res.status}`)
}

async function baixar({ arquivo, id }) {
  const original = new URL(await enderecoOriginal(id))
  for (let qualidade = 75; qualidade >= 35; qualidade -= 5) {
    const url = new URL(original)
    for (const [k, v] of Object.entries({
      w: 800,
      h: 600,
      fit: 'crop',
      crop: 'entropy',
      fm: 'webp',
      q: qualidade,
    })) {
      url.searchParams.set(k, String(v))
    }
    const res = await fetch(url)
    if (!res.ok) throw new Error(`${arquivo}: HTTP ${res.status}`)
    const bytes = Buffer.from(await res.arrayBuffer())
    if (bytes.length <= LIMITE || qualidade === 35) {
      await writeFile(join(PASTA, arquivo), bytes)
      return { arquivo, kb: (bytes.length / 1024).toFixed(1), qualidade }
    }
  }
}

await mkdir(PASTA, { recursive: true })
const resultado = []
for (const foto of FOTOS) {
  try {
    resultado.push(await baixar(foto))
  } catch (erro) {
    resultado.push({ arquivo: foto.arquivo, erro: erro.message })
  }
}
console.table(resultado)
