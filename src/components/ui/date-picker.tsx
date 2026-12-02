"use client"

import * as React from "react"
import { Calendar, CalendarDayButton } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

function DatePicker({
  className,
  datePickerClassName,
  selected,
  onDateSelect,
  ...inputProps
}: Omit<React.ComponentProps<typeof Input>, "onSelect"> & {
  selected?: Date
  onDateSelect?: (date: Date | undefined) => void
  datePickerClassName?: string
}) {
  return (
    <Popover>
      <PopoverTrigger>
        <Input
          placeholder="Select a date"
          className={cn("w-[150px] pr-8", className)}
          {...inputProps}
        />
      </PopoverTrigger>
      <PopoverContent className="w-[250px] p-0" align="start" sideOffset={10}>
        <Calendar
          className={cn(datePickerClassName)}
          mode="single"
          required={false}
          selected={selected}
          onSelect={onDateSelect}
          components={{
            DayButton: CalendarDayButton,
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

export { DatePicker }
