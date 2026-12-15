/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/Tables/expenses-data-table.tsx
"use client";

import * as React from "react";
import { BaseDataTable } from "./base-data-table";
import { useDrawer } from "@/contexts/DrawerContext";
import { useVisibility } from "@/contexts/VisibilityContext";
import { TableActions } from "./table-actions";
import type { UnifiedExpense } from "@/utils/types";
import { Badge } from "@/components/ui/badge";
import { Repeat } from "lucide-react";

type TableData = UnifiedExpense;

interface ExpensesDataTableProps {
  data: TableData[];
  title: string;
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

export function ExpensesDataTable({
  data,
  title,
  emptyTitle,
  emptyDescription,
  icon,
}: ExpensesDataTableProps) {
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
      cell: ({ row }: { row: any }) => {
        const item = row.original as TableData;
        if (!item) return "-";
        const amount = Number(item.amount);
        const formatted = formatCurrency(amount, visible);
        const isRecurring = Boolean(item.isRecurring) || Boolean(item.recurringParentId);
        return (
          <span
            className={`text-right font-bold tabular-nums ${
              isRecurring ? "text-brand-pink" : "text-destructive"
            }`}
          >
            {isRecurring ? "+" : "-"}{formatted}
          </span>
        );
      },
    },
    {
      accessorKey: "type",
      header: "Tipo",
      cell: ({ row }: { row: any }) => {
        const item = row.original as TableData;
        if (!item) return "-";
        const isRecurring = Boolean(item.isRecurring) || Boolean(item.recurringParentId);
        return (
          <span className="text-center text-sm">
            {isRecurring ? (
              <Badge variant="outline" className="gap-1 border-brand-pink/30 bg-brand-pink/10 text-brand-pink">
                <Repeat className="h-3 w-3" />
                Recorrente
              </Badge>
            ) : (
              <span className="text-muted-foreground">-</span>
            )}
          </span>
        );
      },
    },
    {
      accessorKey: "paid",
      header: "Status",
      cell: ({ row }: { row: any }) => {
        const item = row.original as TableData;
        if (!item) return "-";
        return (
          <Badge
            variant={item.paid ? "success" : "warning"}
          >
            {item.paid ? "Pago" : "Pendente"}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      header: "Ações",
      cell: ({ row }: { row: any }) => {
        const item = row.original as TableData;
        if (!item) return null;
        const isRecurring = Boolean(item.isRecurring) || Boolean(item.recurringParentId);
        return (
          <TableActions
            id={item.id}
            isPaid={item.paid}
            onEdit={() => {
              setEditingExpense(item as UnifiedExpense);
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
      data={data}
      columns={columns}
      title={title}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      icon={icon}
    />
  );
}