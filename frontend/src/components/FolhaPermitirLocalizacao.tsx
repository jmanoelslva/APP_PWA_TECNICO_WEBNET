import { useEffect, useState } from 'react'
import { LuMapPin } from 'react-icons/lu'
import { useFecharComVoltar } from '../hooks/useFecharComVoltar'
import { estadoLocalizacao, pedirLocalizacao } from '../utils/localizacaoAuditoria'
import './FolhaPermitirLocalizacao.css'

// Pedido a cada abertura do app enquanto a permissão estiver pendente.
const CHAVE = 'webnet-tecnico-localizacao-perguntada'

function jaPerguntado(): boolean {
  try {
    return sessionStorage.getItem(CHAVE) === '1'
  } catch {
    return true
  }
}

function marcarPerguntado(): void {
  try {
    sessionStorage.setItem(CHAVE, '1')
  } catch {
    // Sem armazenamento: a janela volta no próximo acesso.
  }
}

/** Após o login: pede a localização usada na auditoria das ações de campo, se ainda não foi respondida. */
export default function FolhaPermitirLocalizacao() {
  const [aberta, setAberta] = useState(false)
  const [pedindo, setPedindo] = useState(false)

  useEffect(() => {
    if (jaPerguntado()) return
    let cancelado = false
    void estadoLocalizacao().then((estado) => {
      if (cancelado) return
      if (estado === 'perguntar') setAberta(true)
      else marcarPerguntado()
    })
    return () => {
      cancelado = true
    }
  }, [])

  const fechar = () => {
    marcarPerguntado()
    setAberta(false)
  }
  useFecharComVoltar(aberta, fechar)
  if (!aberta) return null

  const permitir = async () => {
    setPedindo(true)
    await pedirLocalizacao()
    setPedindo(false)
    fechar()
  }

  return (
    <div className="folha-permitir-local-fundo folha-fundo" onClick={fechar}>
      <div
        className="folha-permitir-local folha"
        role="dialog"
        aria-modal="true"
        aria-labelledby="folha-permitir-local-titulo"
        onClick={(evento) => evento.stopPropagation()}
      >
        <span className="folha-permitir-local-icone" aria-hidden="true">
          <LuMapPin size={22} />
        </span>
        <h2 id="folha-permitir-local-titulo">Permitir a localização do celular</h2>
        <p>
          O app grava onde você está a cada ação de campo (OS, conexão, ONU e CTO). É a posição do seu celular naquele
          momento, não o endereço do cliente: esse só muda quando você toca em Marcar local.
        </p>
        <div className="folha-permitir-local-acoes">
          <button type="button" className="botao botao-secundario" onClick={fechar} disabled={pedindo}>
            Agora não
          </button>
          <button
            type="button"
            className="botao botao-primario"
            onClick={() => void permitir()}
            disabled={pedindo}
            aria-busy={pedindo}
          >
            Permitir
          </button>
        </div>
        <p className="folha-permitir-local-obs">Pode ser alterada depois em Configurações › Localização.</p>
      </div>
    </div>
  )
}
