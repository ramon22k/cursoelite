'use client'

import { useEffect, useState } from 'react'

export type Empresa = {
  logoDataUrl: string
  nome: string
  cnpj: string
  endereco: string
  telefone: string
  email: string
}

export const EMPRESA_VAZIA: Empresa = {
  logoDataUrl: '',
  nome: '',
  cnpj: '',
  endereco: '',
  telefone: '',
  email: '',
}

const STORAGE_KEY = 'orcamento.empresa'

export function useEmpresa() {
  const [empresa, setEmpresaState] = useState<Empresa>(EMPRESA_VAZIA)

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(STORAGE_KEY)
      if (salvo) setEmpresaState({ ...EMPRESA_VAZIA, ...JSON.parse(salvo) })
    } catch {
      // ignora localStorage indisponível / JSON inválido
    }
  }, [])

  function setEmpresa(e: Empresa): boolean {
    setEmpresaState(e)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(e))
      return true
    } catch {
      return false
    }
  }

  return { empresa, setEmpresa }
}
