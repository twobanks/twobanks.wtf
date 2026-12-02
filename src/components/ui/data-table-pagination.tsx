"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { type Updater } from "@tanstack/table-core"

interface DataTablePaginationProps {
  className?: string
  pageCount: number
  page: number
  pageSize: number
  setPage: (updater: Updater<number>) => void
  setPageSize: (updater: Updater<number>) => void
}

function DataTablePagination({
  className,
  pageCount,
  page,
  pageSize,
  setPage,
  setPageSize,
}: DataTablePaginationProps) {
  return (
    <div
      data-slot="data-table-pagination"
      className={cn("flex items-center justify-between border-t px-4 pt-4", className)}
    >
      <div className="text-sm">
        Exibindo{" "}
        <span className="font-medium">
          {Math.min(page * pageSize + 1, pageCount * pageSize)} à{" "}
          {Math.min((page + 1) * pageSize, pageCount * pageSize)} de{" "}
          {pageCount * pageSize}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page === 0}
          onClick={() => setPage(0)}
          className="px-2"
        >
          «
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page === 0}
          onClick={() => setPage((p) => Math.max(p - 1, 0))}
          className="h-8 w-8 p-0"
        >
          <ChevronDown className="h-3 w-3 rotate-180" />
        </Button>
        <Select
          defaultValue={pageSize}
          onValueChange={(value) => setPageSize(Number(value))}
        >
          <SelectTrigger className="w-16 h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[10, 20, 50, 100].map((size) => (
              <SelectItem key={String(size)} value={String(size)}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          disabled={page === pageCount - 1}
          onClick={() => setPage((p) => Math.min(p + 1, pageCount - 1))}
          className="h-8 w-8 p-0"
        >
          <ChevronDown className="h-3 w-3" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page === pageCount - 1}
          onClick={() => setPage(pageCount - 1)}
          className="px-2"
        >
          »
        </Button>
      </div>
    </div>
  )
}

export { DataTablePagination }