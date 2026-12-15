"use client";

import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export interface NotFoundProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  homeHref?: string;
}

export function NotFound({
  title = "Página não encontrada",
  description = "O endereço acessado não existe ou foi removido.",
  action,
  homeHref = "/",
}: NotFoundProps) {
  const defaultAction = (
    <div className="flex flex-col sm:flex-row gap-3 items-center w-full max-w-xs">
      <Link href={homeHref} className="w-full sm:w-auto">
        <Button variant="outline" className="w-full sm:w-auto">
          <AlertTriangle className="size-4 mr-2" /> Voltar ao início
        </Button>
      </Link>
    </div>
  );

  return (
    <Card
      surface={1}
      className={cn(
        "border border-border-subtle rounded-2xl w-full max-w-md flex flex-col items-center justify-center gap-4 py-16 px-6",
      )}
    >
      <CardContent className="flex flex-col items-center justify-center gap-4 py-16 px-6">
        <div className="text-muted-foreground">
          <AlertTriangle className="h-12 w-12" />
        </div>

        <div className="flex flex-col gap-1 text-center">
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          {description && (
            <p className="text-sm text-subtle-foreground">{description}</p>
          )}
        </div>

        {action || defaultAction}
      </CardContent>
    </Card>
  );
}