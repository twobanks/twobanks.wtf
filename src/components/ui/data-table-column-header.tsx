"use client"

import * as React from "react"
import { TableHead } from "@/components/ui/table"
import { cn } from "@/lib/utils"

interface DataTableColumnHeaderProps {
  className?: string
  children?: React.ReactNode
}

function DataTableColumnHeader({
  className,
  children,
}: DataTableColumnHeaderProps) {
  return (
    <TableHead className={cn(className)}>{children}</TableHead>
  )
}

export { DataTableColumnHeader }