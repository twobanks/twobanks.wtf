// src/components/Tables/transactions-data-table.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import { DataTable } from "@/components/ui/data-table";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { DataTableToolbar } from "@/components/ui/data-table-toolbar";
import { Input } from "@/components/ui/input";
import { useDrawer } from "@/contexts/DrawerContext";
import { useVisibility } from "@/contexts/VisibilityContext";
import { TableActions } from "./table-actions";
import type { Transaction, UnifiedExpense } from "@/utils/types";
import { BanknoteArrowDown } from "lucide-react";
import { EmptyState } from "@/components/patterns";

type TableData = Transaction | UnifiedExpense;

interface TransactionsDataTableProps {
  data: TableData[];
  title: string;
  type: "income" | "expense";
  emptyTitle: string;
  _emptyDescription: string;
  icon: React.ReactNode;
}

const formatCurrency = (value: number, visible: boolean): string => {
  if (!visible) return "R$ ••••••";
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
};

const formatDate = (date: string | undefined): string => {
  if (!date) return "-";
  const d = new Date(date);
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

export function TransactionsDataTable({
  data,
  title,
  type,
  emptyTitle,
  _emptyDescription,
  icon,
}: TransactionsDataTableProps) {
  const { visible } = useVisibility();
  const { openDrawer, setEditingExpense } = useDrawer();
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(10);
  const [pageCount, setPageCount] = React.useState(0);

  const filteredData = data.filter((item) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return item.description?.toLowerCase().includes(term);
  });

  const columns: any[] = [
    {
      accessorKey: "description",
      header: "Descrição",
      cell: ({ getValue }: { getValue: any }) => String(getValue()),
    },
    {
      accessorKey: "amount",
      header: "Valor",
      cell: ({ getValue: _getValue, row }: { getValue: any; row: any }) => {
        const item = row.original as TableData;
        const amount = Number(item.amount);
        const formatted = formatCurrency(amount, visible);
        const isIncome = type === "income";
        return (
          <span
            className={`text-right font-bold tabular-nums ${
              isIncome ? "text-success" : "text-destructive"
            }`}
          >
            {isIncome ? "+" : "-"}{formatted}
          </span>
        );
      },
    },
    {
      accessorKey: "date",
      header: "Data",
      cell: ({ getValue }: { getValue: any }) => formatDate(String(getValue())),
    },
    {
      id: "actions",
      header: "Ações",
      cell: ({ row }: { row: any }) => {
        const item = row.original as TableData;
        const isRecurring =
          "isRecurring" in item
            ? item.isRecurring
            : !!(item as Transaction).recurringParentId ||
              (item as Transaction).source === "recurring";
        return (
          <TableActions
            id={item.id}
            isPaid={item.paid}
            onEdit={() => {
              setEditingExpense(item as Transaction);
              openDrawer("expense");
            }}
            isRecurring={isRecurring}
          />
        );
      },
    },
  ];

  if (filteredData.length === 0) {
    return (
      <div className="w-full flex flex-col justify-start gap-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-primary/10 text-primary border border-primary/20 shadow-xs">
              {icon}
            </div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              {title}
            </h2>
          </div>
        </div>
        <EmptyState icon={BanknoteArrowDown} title={emptyTitle} />
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col justify-start gap-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-primary/10 text-primary border border-primary/20 shadow-xs">
            {icon}
          </div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            {title}
          </h2>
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
