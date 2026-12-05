import type { Category } from '../data/types'

export function CategoryNav({ categories }: { categories: Category[] }) {
  function scrollTo(id: string) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(`category-${id}`)?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  return (
    <nav
      aria-label="Categorías del menú"
      className="sticky top-0 z-10 flex gap-2 overflow-x-auto border-b border-gray-200 bg-white px-4 py-2"
    >
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          onClick={() => scrollTo(category.id)}
          className="min-h-11 shrink-0 rounded-full border border-gray-300 px-4 font-medium"
        >
          {category.name}
        </button>
      ))}
    </nav>
  )
}
