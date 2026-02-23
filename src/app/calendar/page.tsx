'use client'

import { useState } from 'react'
import { Header } from '@/components/layout/header'
import { CalendarView } from '@/components/calendar/calendar-view'
import { DateEntries } from '@/components/calendar/date-entries'

export default function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())

  return (
    <div>
      <Header
        title="Calendar"
        description="View your time entries by date"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div>
          <CalendarView
            selectedDate={selectedDate}
            onDateSelect={setSelectedDate}
          />
        </div>

        {/* Entries for selected date */}
        <div className="lg:col-span-2">
          <DateEntries selectedDate={selectedDate} />
        </div>
      </div>
    </div>
  )
}
