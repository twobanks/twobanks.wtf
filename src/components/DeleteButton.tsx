"use client"

import { cn } from "@/lib/utils";

export interface DeleteButtonProps {
  confirmation?: string;
  children?: React.ReactNode;
  className?: string;
  type?: "submit" | "button";
}

const DEFAULT_CLASS =
  "text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 font-medium transition-colors px-2 py-1";

export function DeleteButton({
  confirmation = "Tem certeza que deseja excluir este registro?",
  children = "Excluir",
  className,
  type = "submit",
}: DeleteButtonProps) {
  return (
    <button
      type={type}
      className={cn(DEFAULT_CLASS, className)}
      onClick={(e) => {
        if (!window.confirm(confirmation)) {
          e.preventDefault();
        }
      }}
    >
      {children}
    </button>
  );
}
