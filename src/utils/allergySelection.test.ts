import { describe, expect, it } from 'vitest'
import {
  EMPTY_SELECTION,
  buildDeclaration,
  canContinue,
  selectionFromDeclaration,
  toggleAllergen,
  toggleNoAllergies,
} from './allergySelection'

describe('initial state', () => {
  it('starts with nothing selected', () => {
    expect(EMPTY_SELECTION).toEqual({ noAllergies: false, allergens: [] })
  })

  it('does not allow continuing before the diner chooses', () => {
    expect(canContinue(EMPTY_SELECTION)).toBe(false)
  })
})

describe('toggleAllergen', () => {
  it('adds an allergen', () => {
    expect(toggleAllergen(EMPTY_SELECTION, 'milk')).toEqual({
      noAllergies: false,
      allergens: ['milk'],
    })
  })

  it('removes the allergen when toggled again', () => {
    const once = toggleAllergen(EMPTY_SELECTION, 'milk')
    expect(toggleAllergen(once, 'milk').allergens).toEqual([])
  })

  it('unchecks "no allergies" when an allergen is checked', () => {
    const none = toggleNoAllergies(EMPTY_SELECTION)
    expect(toggleAllergen(none, 'milk')).toEqual({ noAllergies: false, allergens: ['milk'] })
  })

  it('keeps the canonical order regardless of click order', () => {
    let selection = toggleAllergen(EMPTY_SELECTION, 'molluscs')
    selection = toggleAllergen(selection, 'gluten')
    selection = toggleAllergen(selection, 'milk')
    expect(selection.allergens).toEqual(['gluten', 'milk', 'molluscs'])
  })

  it('blocks continuing again after the last allergen is unchecked', () => {
    const once = toggleAllergen(EMPTY_SELECTION, 'eggs')
    expect(canContinue(once)).toBe(true)
    expect(canContinue(toggleAllergen(once, 'eggs'))).toBe(false)
  })

  it('does not modify the previous selection', () => {
    const before = toggleAllergen(EMPTY_SELECTION, 'milk')
    toggleAllergen(before, 'eggs')
    expect(before.allergens).toEqual(['milk'])
  })
})

describe('toggleNoAllergies', () => {
  it('selects "no allergies" and allows continuing', () => {
    const selection = toggleNoAllergies(EMPTY_SELECTION)
    expect(selection).toEqual({ noAllergies: true, allergens: [] })
    expect(canContinue(selection)).toBe(true)
  })

  it('clears every checked allergen', () => {
    const withAllergens = toggleAllergen(toggleAllergen(EMPTY_SELECTION, 'milk'), 'eggs')
    expect(toggleNoAllergies(withAllergens)).toEqual({ noAllergies: true, allergens: [] })
  })

  it('goes back to the empty state when toggled again', () => {
    const none = toggleNoAllergies(EMPTY_SELECTION)
    expect(toggleNoAllergies(none)).toEqual(EMPTY_SELECTION)
    expect(canContinue(toggleNoAllergies(none))).toBe(false)
  })
})

describe('buildDeclaration', () => {
  it('returns null when nothing is chosen, even if the text field has content', () => {
    expect(buildDeclaration(EMPTY_SELECTION, 'alergia a la papaya')).toBeNull()
  })

  it('builds an empty allergen list for "no allergies"', () => {
    expect(buildDeclaration(toggleNoAllergies(EMPTY_SELECTION), '')).toEqual({
      allergens: [],
      otherRestrictions: '',
    })
  })

  it('includes the chosen allergens', () => {
    const selection = toggleAllergen(EMPTY_SELECTION, 'peanuts')
    expect(buildDeclaration(selection, '')).toEqual({
      allergens: ['peanuts'],
      otherRestrictions: '',
    })
  })

  it('trims the other restrictions text', () => {
    const selection = toggleAllergen(EMPTY_SELECTION, 'peanuts')
    expect(buildDeclaration(selection, '  sin picante  ')?.otherRestrictions).toBe('sin picante')
  })
})

describe('selectionFromDeclaration', () => {
  it('maps an empty declaration to "no allergies"', () => {
    expect(selectionFromDeclaration({ allergens: [], otherRestrictions: '' })).toEqual({
      noAllergies: true,
      allergens: [],
    })
  })

  it('maps a declaration with allergens to the same allergens', () => {
    expect(
      selectionFromDeclaration({ allergens: ['fish', 'milk'], otherRestrictions: '' }),
    ).toEqual({ noAllergies: false, allergens: ['fish', 'milk'] })
  })
})
