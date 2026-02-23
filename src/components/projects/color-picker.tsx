'use client'

import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'

const COLORS = [
  '#6366f1', // Indigo
  '#8b5cf6', // Violet
  '#a855f7', // Purple
  '#d946ef', // Fuchsia
  '#ec4899', // Pink
  '#f43f5e', // Rose
  '#ef4444', // Red
  '#f97316', // Orange
  '#f59e0b', // Amber
  '#eab308', // Yellow
  '#84cc16', // Lime
  '#22c55e', // Green
  '#10b981', // Emerald
  '#14b8a6', // Teal
  '#06b6d4', // Cyan
  '#0ea5e9', // Sky
  '#3b82f6', // Blue
  '#6b7280', // Gray
]

interface ColorPickerProps {
  value: string
  onChange: (color: string) => void
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div className="grid grid-cols-6 gap-3 p-4 rounded-2xl glass">
      {COLORS.map((color) => (
        <button
          key={color}
          type="button"
          onClick={() => onChange(color)}
          className={cn(
            'w-9 h-9 rounded-xl transition-all duration-200 hover:scale-110 flex items-center justify-center shadow-sm',
            value === color && 'ring-2 ring-offset-2 ring-gray-700 scale-110'
          )}
          style={{ backgroundColor: color }}
          aria-label={`Select color ${color}`}
        >
          {value === color && (
            <Check className="w-4 h-4 text-white drop-shadow-sm" />
          )}
        </button>
      ))}
    </div>
  )
}
