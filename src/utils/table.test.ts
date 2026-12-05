import { describe, expect, it } from 'vitest'
import { MAX_TABLE, parseTable } from './table'

describe('parseTable', () => {
  it('reads a valid table number', () => {
    expect(parseTable('?mesa=7')).toEqual({ status: 'valid', table: 7 })
  })

  it('works without the leading question mark', () => {
    expect(parseTable('mesa=7')).toEqual({ status: 'valid', table: 7 })
  })

  it('ignores other query parameters', () => {
    expect(parseTable('?utm=qr&mesa=12&lang=es')).toEqual({ status: 'valid', table: 12 })
  })

  it('accepts leading zeros', () => {
    expect(parseTable('?mesa=007')).toEqual({ status: 'valid', table: 7 })
  })

  it('accepts surrounding spaces', () => {
    expect(parseTable('?mesa=%207%20')).toEqual({ status: 'valid', table: 7 })
  })

  it('accepts the highest allowed table', () => {
    expect(parseTable(`?mesa=${MAX_TABLE}`)).toEqual({ status: 'valid', table: MAX_TABLE })
  })

  it('reports missing when there is no query string', () => {
    expect(parseTable('')).toEqual({ status: 'missing' })
  })

  it('reports missing when the parameter is not present', () => {
    expect(parseTable('?otro=1')).toEqual({ status: 'missing' })
  })

  it('reports missing when the parameter is empty', () => {
    expect(parseTable('?mesa=')).toEqual({ status: 'missing' })
    expect(parseTable('?mesa=%20%20')).toEqual({ status: 'missing' })
  })

  it.each(['abc', '7abc', 'a7', '0', '00', '-3', '1.5', '1e2', '1000', '12345', '7,5', 'NaN'])(
    'reports invalid for "%s"',
    (value) => {
      expect(parseTable(`?mesa=${value}`)).toEqual({ status: 'invalid' })
    },
  )

  it('reports invalid when the parameter is repeated', () => {
    expect(parseTable('?mesa=7&mesa=8')).toEqual({ status: 'invalid' })
    expect(parseTable('?mesa=7&mesa=7')).toEqual({ status: 'invalid' })
  })
})
