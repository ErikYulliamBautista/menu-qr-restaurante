import { useState } from 'react'

interface DishImageProps {
  src: string
  className?: string
}

export function DishImage({ src, className = 'size-24' }: DishImageProps) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center rounded-lg bg-gray-200 text-3xl ${className}`}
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
      className={`shrink-0 rounded-lg object-cover ${className}`}
    />
  )
}
