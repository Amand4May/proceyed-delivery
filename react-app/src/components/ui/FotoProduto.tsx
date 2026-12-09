import type { ImgHTMLAttributes } from 'react'

const RESERVA = '/images/produtos/placeholder.svg'

interface Props extends ImgHTMLAttributes<HTMLImageElement> {
  /** Obrigatório: "" quando a foto é decorativa (o nome já aparece ao lado). */
  alt: string
}

/** Foto do produto. Se o arquivo não existir, mostra a imagem de reserva. */
export default function FotoProduto({ alt, ...props }: Props) {
  return (
    <img
      loading="lazy"
      width={800}
      height={600}
      alt={alt}
      {...props}
      onError={(e) => {
        if (!e.currentTarget.src.endsWith(RESERVA)) e.currentTarget.src = RESERVA
      }}
    />
  )
}
