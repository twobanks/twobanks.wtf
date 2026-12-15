/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import {
  createCoreRowModel,
  createSortedRowModel,
  createFilteredRowModel,
  createPaginatedRowModel,
  rowSortingFeature,
  rowSelectionFeature,
  columnVisibilityFeature,
} from "@tanstack/table-core";
import { useTable, flexRender } from "@tanstack/react-table";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronDown } from "lucide-react";

type AnyTable = ReturnType<typeof useTable>

interface DataTableProps<TData extends Record<string, unknown>> {
  columns: any[]
  data: TData[]
  initialState?: any
  pageSize?: number
  className?: string
  onTableReady?: (table: AnyTable) => void
}

function DataTable<TData extends Record<string, unknown>>({
  columns,
  data,
  initialState,
  pageSize = 10,
  className,
  onTableReady,
}: DataTableProps<TData>) {
  const table = useTable({
    columns,
    data,
    initialState,
    pageSize,
    features: {
      rowSortingFeature,
      rowSelectionFeature,
      columnVisibilityFeature,
    },
    getCoreRowModel: createCoreRowModel(),
    getSortedRowModel: createSortedRowModel(),
    getFilteredRowModel: createFilteredRowModel(),
    getPaginationRowModel: createPaginatedRowModel(),
  } as any) as AnyTable

  // Notifica o consumidor que a instância da tabela está pronta.
  // Executado em useEffect para garantir que a instância `table` esteja
  // completamente inicializada.
  React.useEffect(() => {
    if (!onTableReady) return

    onTableReady(table)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div data-slot="data-table" className={cn(className)}>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const h = header as any
                const column = h.column as any
                const canSort =
                  typeof column?.getCanSort === "function"
                    ? column.getCanSort()
                    : false
                return (
                  <TableHead key={header.id}>
                    {h.isPlaceholder ? null : (
                      <div className="flex items-center gap-1">
                        <span>{flexRender(
                          h.column.columnDef.header,
                          h.getContext(),
                        )}</span>
                        {canSort ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="ml-auto h-6 w-6 p-0 text-muted-foreground"
                            onClick={
                              typeof column?.getToggleSortingHandler ==
                              "function"
                                ? column.getToggleSortingHandler()
                                : undefined
                            }
                            disabled={
                              typeof column?.getIsSorted === "function"
                                ? column.getIsSorted() === false
                                : false
                            }
                          >
                            <ChevronDown className="h-3 w-3 shrink-0" />
                          </Button>
                        ) : null}
                      </div>
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => {
            const r = row as any
            return (
              <TableRow
                key={r.id}
                data-state={
                  typeof r.getIsSelected === "function" &&
                  r.getIsSelected()
                    ? "selected"
                    : undefined
                }
              >
                {typeof r.getVisibleCells === "function"
                  ? r.getVisibleCells().map((cell: any) => {
                      const c = cell as any
                      return (
                        <TableCell
                          key={c.id}
                        >
                          {flexRender(
                            c.column.columnDef.cell,
                            c.getContext(),
                          )}
                        </TableCell>
                      )
                    })
                  : r.getAllCells().map((cell: any) => {
                      const c = cell as any
                      return (
                        <TableCell
                          key={c.id}
                        >
                          {flexRender(
                            c.column.columnDef.cell,
                            c.getContext(),
                          )}
                        </TableCell>
                      )
                    })}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

export { DataTable }
