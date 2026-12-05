import { useState } from 'react'
import { menu } from './data/catalog'
import type { AllergyDeclaration } from './data/types'
import { AllergyPage } from './pages/AllergyPage'
import { MenuPage } from './pages/MenuPage'
import { loadDeclaration, saveDeclaration } from './utils/allergyStorage'
import { groupByCategory } from './utils/menu'

const groups = groupByCategory(menu)

// Reading window.localStorage can throw in some browsers (blocked cookies)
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
  // Temporary: replaced by the real cart in the cart issue
  const [addedCount, setAddedCount] = useState(0)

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

  return (
    <>
      <MenuPage
        groups={groups}
        declaration={declaration}
        onEditAllergies={() => setEditing(true)}
        onAdd={() => setAddedCount((count) => count + 1)}
      />
      <p className="fixed inset-x-0 bottom-0 border-t border-gray-200 bg-white p-3 text-center text-sm">
        Platos agregados (temporal): {addedCount}
      </p>
    </>
  )
}

export default App
