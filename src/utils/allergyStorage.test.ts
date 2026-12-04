import { describe, expect, it } from 'vitest'
import { STORAGE_KEY, loadDeclaration, parseDeclaration, saveDeclaration } from './allergyStorage'

function createFakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value)
    },
  }
}

const blockedStorage = {
  getItem: () => {
    throw new Error('storage blocked')
  },
  setItem: () => {
    throw new Error('storage blocked')
  },
}

describe('parseDeclaration', () => {
  it('returns null when nothing was stored', () => {
    expect(parseDeclaration(null)).toBeNull()
  })

  it('returns null for text that is not valid JSON', () => {
    expect(parseDeclaration('{not json')).toBeNull()
  })

  it('returns null when the value is not an object', () => {
    expect(parseDeclaration('42')).toBeNull()
    expect(parseDeclaration('null')).toBeNull()
  })

  it('returns null when an allergen key is invalid', () => {
    expect(parseDeclaration('{"allergens":["shellfish"],"otherRestrictions":""}')).toBeNull()
  })

  it('returns null when allergens is not a list', () => {
    expect(parseDeclaration('{"allergens":"milk","otherRestrictions":""}')).toBeNull()
  })

  it('returns null when otherRestrictions is not text', () => {
    expect(parseDeclaration('{"allergens":[],"otherRestrictions":5}')).toBeNull()
  })

  it('accepts a valid declaration with no allergens', () => {
    expect(parseDeclaration('{"allergens":[],"otherRestrictions":""}')).toEqual({
      allergens: [],
      otherRestrictions: '',
    })
  })

  it('accepts a valid declaration with allergens', () => {
    expect(parseDeclaration('{"allergens":["milk"],"otherRestrictions":"sin ají"}')).toEqual({
      allergens: ['milk'],
      otherRestrictions: 'sin ají',
    })
  })
})

describe('saveDeclaration and loadDeclaration', () => {
  it('loads what was saved', () => {
    const storage = createFakeStorage()
    const declaration = { allergens: ['eggs' as const], otherRestrictions: 'sin cebolla' }
    expect(saveDeclaration(storage, declaration)).toBe(true)
    expect(loadDeclaration(storage)).toEqual(declaration)
  })

  it('returns null when nothing was saved', () => {
    expect(loadDeclaration(createFakeStorage())).toBeNull()
  })

  it('returns null when the stored value is corrupt', () => {
    expect(loadDeclaration(createFakeStorage({ [STORAGE_KEY]: 'garbage' }))).toBeNull()
  })

  it('returns null when storage throws', () => {
    expect(loadDeclaration(blockedStorage)).toBeNull()
  })

  it('returns null when there is no storage at all', () => {
    expect(loadDeclaration(null)).toBeNull()
  })

  it('reports failure when storage throws or is missing', () => {
    const declaration = { allergens: [], otherRestrictions: '' }
    expect(saveDeclaration(blockedStorage, declaration)).toBe(false)
    expect(saveDeclaration(null, declaration)).toBe(false)
  })
})
