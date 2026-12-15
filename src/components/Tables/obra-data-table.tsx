// src/components/Tables/obra-data-table.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import { BaseDataTable } from "./base-data-table";
import { HardHat } from "lucide-react";
import { useDrawer } from "@/contexts/DrawerContext";
import { useVisibility } from "@/contexts/VisibilityContext";
import { TableActions } from "./table-actions";
import type { Transaction } from "@/utils/types";

interface ObraDataTableProps {
  data: Transaction[];
  obraCategoryExists: boolean;
  _categories: any[];
  _accounts: any[];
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

export function ObraDataTable({
  data,
  obraCategoryExists,
  _categories,
  _accounts,
}: ObraDataTableProps) {
  const { visible } = useVisibility();
  const { openDrawer, setEditingExpense } = useDrawer();

  if (!obraCategoryExists) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold leading-10 tracking-tight text-foreground">
          Obra (Gastos Tempor&aacute;rios)
        </h1>
        <p className="text-muted-foreground">
          Crie uma categoria chamada &quot;Obra&quot; para agrupar esses gastos.
        </p>
      </div>
    );
  }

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
        const item = row.original as Transaction;
        if (!item) return "-";
        const amount = Number(item.amount);
        const formatted = formatCurrency(amount, visible);
        return (
          <span className="text-right font-bold tabular-nums text-destructive">
            -{formatted}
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
        const item = row.original as Transaction;
        if (!item) return null;
        return (
          <TableActions
            id={item.id}
            isPaid={item.paid}
            onEdit={() => {
              setEditingExpense(item);
              openDrawer("expense");
            }}
            isRecurring={!!item.recurringParentId}
          />
        );
      },
    },
  ];

  return (
    <BaseDataTable
      data={data as any}
      columns={columns}
      title="Construção"
      emptyTitle="Nenhum gasto de obra neste mês."
      icon={<HardHat />}
    />
  );
}