import { ArrowLeft, CircleAlert } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ApiError } from '@/api/apiClient'
import { criarCliente, listarClientes } from '@/api/clientesService'
import Botao from '@/components/ui/Botao'
import Campo from '@/components/ui/Campo'
import { Carregando } from '@/components/ui/Skeleton'
import { useClienteSalvo } from '@/context/clienteSalvo'
import { useDados } from '@/hooks/useDados'
import type { Cliente, DadosCliente } from '@/types'
import { validarCliente, type ErrosCliente } from '@/utils/validacoes'
import pagina from './pagina.module.css'
import styles from './Identificacao.module.css'

const vazio: DadosCliente = {
  nome: '',
  telefone: '',
  email: '',
  endereco: { rua: '', numero: '', complemento: '', bairro: '', cidade: '', cep: '' },
}

// Ordem dos campos na tela, para levar o foco ao primeiro com erro.
const ordem = [
  'nome',
  'telefone',
  'email',
  'endereco.cep',
  'endereco.rua',
  'endereco.numero',
  'endereco.bairro',
  'endereco.cidade',
]

/*
 * Tela de identificação: escolher um cliente já cadastrado ou cadastrar um novo.
 * Validação em duas camadas: primeiro no front (validarCliente, resposta imediata)
 * e depois na API, que pode devolver 422 com erros por campo.
 */
export default function Identificacao() {
  const navigate = useNavigate()
  const [, salvarCliente] = useClienteSalvo()
  const { estado } = useDados(listarClientes)
  const [dados, setDados] = useState(vazio)
  const [erros, setErros] = useState<ErrosCliente>({})
  const [enviando, setEnviando] = useState(false)
  const [erroGeral, setErroGeral] = useState('')

  function escolher(cliente: Cliente) {
    salvarCliente(cliente)
    navigate('/checkout')
  }

  function alterar(campo: string, valor: string) {
    if (campo.startsWith('endereco.')) {
      const chave = campo.slice('endereco.'.length)
      setDados({ ...dados, endereco: { ...dados.endereco, [chave]: valor } })
    } else {
      setDados({ ...dados, [campo]: valor })
    }
    // O erro some assim que a pessoa começa a corrigir.
    if (erros[campo]) setErros({ ...erros, [campo]: '' })
  }

  function mostrarErros(novos: ErrosCliente) {
    setErros(novos)
    const primeiro = ordem.find((campo) => novos[campo])
    if (primeiro) document.getElementById(primeiro)?.focus()
  }

  // Envio do formulário: valida, cadastra na API e segue para o checkout.
  async function enviar(evento: FormEvent) {
    evento.preventDefault() // impede o navegador de recarregar a página
    setErroGeral('')
    const encontrados = validarCliente(dados)
    if (Object.keys(encontrados).length > 0) return mostrarErros(encontrados)

    setEnviando(true)
    try {
      escolher(await criarCliente(dados))
    } catch (erro) {
      if (erro instanceof ApiError && erro.detalhes?.campos)
        mostrarErros(erro.detalhes.campos)
      else setErroGeral(erro instanceof Error ? erro.message : 'Algo deu errado.')
      setEnviando(false)
    }
  }

  // Encurta: valor e onChange de cada campo.
  const ligar = (campo: string) => ({
    id: campo,
    erro: erros[campo] || undefined,
    value: campo.startsWith('endereco.')
      ? (dados.endereco[campo.slice(9) as keyof typeof dados.endereco] ?? '')
      : (dados[campo as 'nome' | 'telefone' | 'email'] ?? ''),
    onChange: (e: { target: { value: string } }) => alterar(campo, e.target.value),
  })

  const clientes = estado.status === 'sucesso' ? estado.dados : []

  return (
    <>
      <Link to="/carrinho" className={pagina.voltar}>
        <ArrowLeft aria-hidden="true" size={20} />
        Voltar ao carrinho
      </Link>
      <h1>Quem vai receber?</h1>

      {estado.status === 'carregando' && <Carregando quantidade={1} altura="88px" />}
      {clientes.length > 0 && (
        <section aria-labelledby="titulo-salvos" className={pagina.secao}>
          <h2 id="titulo-salvos">Já pediu antes?</h2>
          <ul className={styles.clientes}>
            {clientes.map((c) => (
              <li key={c.id} className={`${pagina.painel} ${styles.cliente}`}>
                <div>
                  <strong>{c.nome}</strong>
                  <p>
                    {c.endereco.rua}, {c.endereco.numero} · {c.endereco.bairro}
                  </p>
                </div>
                <Botao variante="secundaria" onClick={() => escolher(c)}>
                  Sou eu
                </Botao>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="titulo-novo" className={pagina.secao}>
        <h2 id="titulo-novo">{clientes.length > 0 ? 'Ou cadastre-se' : 'Seus dados'}</h2>
        <form className={styles.formulario} onSubmit={enviar} noValidate>
          <fieldset className={styles.grupo}>
            <legend>Contato</legend>
            <Campo rotulo="Nome completo" autoComplete="name" {...ligar('nome')} />
            <Campo
              rotulo="Telefone com DDD"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="(11) 98888-7777"
              className={styles.metade}
              {...ligar('telefone')}
            />
            <Campo
              rotulo="E-mail"
              type="email"
              autoComplete="email"
              className={styles.metade}
              {...ligar('email')}
            />
          </fieldset>

          <fieldset className={styles.grupo}>
            <legend>Endereço de entrega</legend>
            <Campo
              rotulo="CEP"
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="00000-000"
              className={styles.terco}
              {...ligar('endereco.cep')}
            />
            <Campo
              rotulo="Rua"
              autoComplete="address-line1"
              className={styles.doisTercos}
              {...ligar('endereco.rua')}
            />
            <Campo
              rotulo="Número"
              className={styles.terco}
              {...ligar('endereco.numero')}
            />
            <Campo
              rotulo="Complemento (opcional)"
              autoComplete="address-line2"
              className={styles.doisTercos}
              {...ligar('endereco.complemento')}
            />
            <Campo
              rotulo="Bairro"
              className={styles.metade}
              {...ligar('endereco.bairro')}
            />
            <Campo
              rotulo="Cidade"
              autoComplete="address-level2"
              className={styles.metade}
              {...ligar('endereco.cidade')}
            />
          </fieldset>

          {erroGeral && (
            <p className={pagina.alerta} role="alert">
              <CircleAlert aria-hidden="true" size={20} />
              {erroGeral}
            </p>
          )}

          <Botao type="submit" largo disabled={enviando}>
            {enviando ? 'Salvando…' : 'Continuar para revisão'}
          </Botao>
        </form>
      </section>
    </>
  )
}
