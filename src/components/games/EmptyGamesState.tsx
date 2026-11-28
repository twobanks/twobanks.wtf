"use client";

import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { AlertCircle, Gamepad2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { syncGamesAction } from "@/actions/sync-games";
import { useTransition } from "react";

export interface EmptyGamesStateProps {
  missingSteam: boolean;
  missingPsn: boolean;
}

export function EmptyGamesState({
  missingSteam,
  missingPsn,
}: EmptyGamesStateProps) {
  const [isPending, startTransition] = useTransition();

  const handleSync = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await syncGamesAction();
    });
  };

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardContent className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
          <AlertCircle className="size-8 text-muted-foreground" />
        </div>
        <CardTitle className="text-lg font-semibold text-foreground">
          Biblioteca de jogos vazia
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground mb-6">
          Configure as credenciais da Steam e/ou PSN para sincronizar seus jogos.
        </CardDescription>

        <div className="space-y-2 text-xs text-muted-foreground mb-8">
          {missingSteam && (
            <div className="flex items-start gap-2">
              <Gamepad2 className="size-4 shrink-0 mt-0.5" />
              <span>Steam: defina `STEAM_API_KEY` e `STEAM_ID` no `.env.local`</span>
            </div>
          )}
          {missingPsn && (
            <div className="flex items-start gap-2">
              <Gamepad2 className="size-4 shrink-0 mt-0.5" />
              <span>PSN: defina `PSN_NPSSO_TOKEN` e `PSN_ACCOUNT_ID` no `.env.local`</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSync} className="flex flex-col gap-3 w-full">
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <RefreshCw className="size-4 animate-spin mr-2" />
                Sincronizando…
              </>
            ) : (
              <>
                <RefreshCw className="size-4 mr-2" />
                Sincronizar agora
              </>
            )}
          </Button>
        </form>

        <p className="text-[11px] text-muted-foreground mt-4">
          A sincronização também pode ser disparada em /api/sync-games (autenticado).
        </p>
      </CardContent>
    </Card>
  );
}
