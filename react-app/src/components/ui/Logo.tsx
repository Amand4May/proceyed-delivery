/*
 * Logo do Burger dos Dev: um hambúrguer dentro de uma tag, como <🍔/>.
 * Os sinais < e /> usam currentColor, então seguem a cor do texto ao redor
 * (creme no cabeçalho escuro, carvão no comprovante).
 * É decorativo (aria-hidden): o nome "Burger dos Dev" sempre aparece ao lado.
 */
export default function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 62 32"
      width="48"
      height="25"
      aria-hidden="true"
      className={className}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* < */}
        <path d="M9 9 3 16l6 7" />
        {/* /> */}
        <path d="m45 25 4.5-18" />
        <path d="m53 9 6 7-6 7" />
      </g>
      {/* Pão de cima, com gergelim */}
      <path d="M14 15a14 9 0 0 1 28 0z" style={{ fill: 'var(--cor-mostarda)' }} />
      <g style={{ fill: 'var(--cor-carvao)' }}>
        <ellipse cx="23" cy="10" rx="1.3" ry="0.8" />
        <ellipse cx="28" cy="8.5" rx="1.3" ry="0.8" />
        <ellipse cx="33" cy="10" rx="1.3" ry="0.8" />
      </g>
      {/* Alface */}
      <path
        d="M13 17.2q2.3-1.6 4.6 0t4.6 0 4.6 0 4.6 0 4.6 0 4.6 0"
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        style={{ stroke: 'var(--cor-sucesso)' }}
      />
      {/* Carne */}
      <rect
        x="14"
        y="18.5"
        width="28"
        height="4.5"
        rx="2.2"
        style={{ fill: 'var(--cor-brasa)' }}
      />
      {/* Pão de baixo */}
      <rect
        x="14"
        y="24.5"
        width="28"
        height="4"
        rx="2"
        style={{ fill: 'var(--cor-mostarda)' }}
      />
    </svg>
  )
}
