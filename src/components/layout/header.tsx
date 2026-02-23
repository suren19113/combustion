'use client'

interface HeaderProps {
  title: string
  description?: string
}

export function Header({ title, description }: HeaderProps) {
  return (
    <div className="mb-6 sm:mb-8">
      <h1 className="text-2xl sm:text-3xl font-bold gradient-text tracking-tight">{title}</h1>
      {description && (
        <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-500 font-medium">{description}</p>
      )}
    </div>
  )
}
