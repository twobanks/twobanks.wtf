"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface DataTableToolbarProps {
  className?: string
  children?: React.ReactNode
}

function DataTableToolbar({
  className,
  children,
}: DataTableToolbarProps) {
  return (
    <div
      data-slot="data-table-toolbar"
      className={cn(
        "flex items-center justify-between space-y-2 px-4 pt-4 pb-2 sm:flex sm:space-y-0",
        className
      )}
    >
      {children}
    </div>
  )
}

export { DataTableToolbar }