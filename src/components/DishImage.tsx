import { useState } from 'react'

export function DishImage({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        aria-hidden="true"
        className="flex size-24 shrink-0 items-center justify-center rounded-lg bg-gray-200 text-3xl"
      >
        🍽️
      </div>
    )
  }

  return (
    <img
      src={`${import.meta.env.BASE_URL}${src}`}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className="size-24 shrink-0 rounded-lg object-cover"
    />
  )
}
