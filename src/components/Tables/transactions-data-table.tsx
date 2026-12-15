// src/components/Tables/transactions-data-table.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import { BaseDataTable } from "./base-data-table";
import { useDrawer } from "@/contexts/DrawerContext";
import { useVisibility } from "@/contexts/VisibilityContext";
import { TableActions } from "./table-actions";
import type { Transaction, UnifiedExpense } from "@/utils/types";

type TableData = Transaction | UnifiedExpense;

interface TransactionsDataTableProps {
  data: TableData[];
  title: string;
  type: "income" | "expense";
  emptyTitle: string;
  emptyDescription: string;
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
  emptyDescription,
  icon,
}: TransactionsDataTableProps) {
  const { visible } = useVisibility();
  const { openDrawer, setEditingExpense } = useDrawer();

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
        if (!item) return "-";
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
        if (!item) return null;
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

  return (
    <BaseDataTable
      data={data as any}
      columns={columns}
      title={title}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      icon={icon}
    />
  );
}
