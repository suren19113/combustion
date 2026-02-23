'use client'

import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface CalendarViewProps {
  selectedDate: Date | undefined
  onDateSelect: (date: Date | undefined) => void
}

export function CalendarView({ selectedDate, onDateSelect }: CalendarViewProps) {
  return (
    <Card className="glass-strong rounded-3xl border-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-semibold text-gray-800">Select Date</CardTitle>
      </CardHeader>
      <CardContent className="flex justify-center pb-6">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={onDateSelect}
          className="rounded-2xl glass p-4"
        />
      </CardContent>
    </Card>
  )
}
