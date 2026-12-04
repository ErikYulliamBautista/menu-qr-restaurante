import { useState } from 'react'
import { ALLERGEN_LABELS } from './data/allergens'
import menu from './data/menu.json'
import type { AllergyDeclaration } from './data/types'
import { AllergyPage } from './pages/AllergyPage'
import { loadDeclaration, saveDeclaration } from './utils/allergyStorage'

function browserStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

function App() {
  const [declaration, setDeclaration] = useState<AllergyDeclaration | null>(() =>
    loadDeclaration(browserStorage()),
  )
  const [editing, setEditing] = useState(false)

  if (declaration === null || editing) {
    return (
      <AllergyPage
        initial={declaration}
        onConfirm={(confirmed) => {
          saveDeclaration(browserStorage(), confirmed)
          setDeclaration(confirmed)
          setEditing(false)
        }}
        onCancel={declaration ? () => setEditing(false) : undefined}
      />
    )
  }

  const summary =
    declaration.allergens.length === 0
      ? 'ninguna'
      : declaration.allergens.map((key) => ALLERGEN_LABELS[key]).join(', ')

  return (
    <div className="mx-auto min-h-screen max-w-md bg-gray-50">
      <header className="flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3">
        <div>
          <h1 className="text-lg font-bold text-emerald-700">Menú QR</h1>
          <p className="text-sm text-gray-700">Alergias: {summary}</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="min-h-11 rounded-lg border border-gray-300 px-4 font-medium"
        >
          Editar
        </button>
      </header>
      <main className="p-4">
        <p className="text-gray-600">{menu.items.length} platos cargados desde menu.json</p>
      </main>
    </div>
  )
}

export default App
