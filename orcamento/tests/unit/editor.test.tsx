// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import OrcamentoEditor from '@/components/OrcamentoEditor'

afterEach(cleanup)

describe('OrcamentoEditor', () => {
  it('começa com total zerado', () => {
    render(<OrcamentoEditor />)
    expect(screen.getByTestId('total')).toHaveTextContent('R$')
    expect(screen.getByTestId('total')).toHaveTextContent('0,00')
  })

  it('ao adicionar um item por m² e preencher, o total reflete o valor', () => {
    render(<OrcamentoEditor />)
    fireEvent.click(screen.getByText('+ Item por m²'))

    const comprimento = screen.getByLabelText('Comprimento (m)') as HTMLInputElement
    const altura = screen.getByLabelText('Altura (m)') as HTMLInputElement
    const preco = screen.getByLabelText('Preço do m²') as HTMLInputElement

    fireEvent.change(comprimento, { target: { value: '2' } })
    fireEvent.change(altura, { target: { value: '1' } })
    fireEvent.change(preco, { target: { value: '100' } })

    // 2 × 1 × 1 chapa × 100 = 200
    expect(screen.getByTestId('total')).toHaveTextContent('200,00')
  })
})
