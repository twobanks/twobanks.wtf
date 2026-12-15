/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/Tables/base-data-table.tsx
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { DataTable } from "@/components/ui/data-table";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { DataTableToolbar } from "@/components/ui/data-table-toolbar";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/patterns";

interface BaseDataTableProps<TData extends Record<string, unknown>> {
  data: TData[];
  columns: any[];
  title: string;
  emptyTitle?: string;
  emptyDescription?: string;
  icon?: React.ReactNode;
  pageSize?: number;
  className?: string;
  emptyComponent?: React.ReactNode;
  /** Chave do item usada na busca client-side (padrão: "description"). */
  searchKey?: string;
}

export function BaseDataTable<TData extends Record<string, unknown>>({
  data,
  columns,
  title,
  emptyTitle,
  emptyDescription,
  icon,
  pageSize: pageSizeProp = 10,
  className,
  emptyComponent,
  searchKey: searchKeyProp = "description",
}: BaseDataTableProps<TData>) {
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(pageSizeProp);
  const [pageCount, setPageCount] = React.useState(0);

  const filteredData = data.filter((item) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return String(item[searchKeyProp] ?? "").toLowerCase().includes(term);
  });

  const resolvedEmptyTitle = emptyTitle ?? `Nenhum ${String(title).toLowerCase()} encontrado.`;

  if (filteredData.length === 0) {
    return (
      <div className={cn("w-full flex flex-col justify-start gap-4", className)}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-primary/10 text-primary border border-primary/20 shadow-xs">
              {icon}
            </div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">{title}</h2>
          </div>
        </div>
        {emptyComponent ?? (
          <EmptyState
            icon={icon as any}
            title={resolvedEmptyTitle}
            description={emptyDescription}
          />
        )}
      </div>
    );
  }

  return (
    <div className={cn("w-full flex flex-col justify-start gap-4", className)}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-primary/10 text-primary border border-primary/20 shadow-xs">
            {icon}
          </div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">{title}</h2>
        </div>
      </div>

      <DataTableToolbar className="mt-4">
        <div className="flex w-full max-w-md">
          <Input
            placeholder="Buscar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full"
          />
        </div>
      </DataTableToolbar>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs mt-2">
        <DataTable
          columns={columns}
          data={filteredData as any}
          pageSize={pageSize}
          onTableReady={(table) =>
            setPageCount(
              typeof table?.getPageCount === "function"
                ? table.getPageCount()
                : 0,
            )
          }
        />
      </div>

      <DataTablePagination
        pageCount={pageCount}
        page={page}
        pageSize={pageSize}
        setPage={(updater) => {
          setPage(typeof updater === "function" ? updater(page) : updater);
        }}
        setPageSize={(updater) => {
          setPageSize(
            typeof updater === "function" ? updater(pageSize) : updater,
          );
        }}
      />
    </div>
  );
}