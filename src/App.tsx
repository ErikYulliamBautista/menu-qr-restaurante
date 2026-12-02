import menu from './data/menu.json'

const unused = 123

function App() {
  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-2xl font-bold text-emerald-700">Menú QR</h1>
      <p className="mt-2 text-gray-600">{menu.items.length} platos cargados desde menu.json</p>
    </main>
  )
}

export default App
