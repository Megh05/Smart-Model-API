import { Link } from "wouter";
import {
  useListConfigs,
  useDeleteConfig,
  getListConfigsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Plus, Settings, Trash2, Pencil, Star } from "lucide-react";

export default function ConfigsList() {
  const queryClient = useQueryClient();

  const { data: configs, isLoading } = useListConfigs({
    query: { queryKey: getListConfigsQueryKey() },
  });

  const deleteConfig = useDeleteConfig({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListConfigsQueryKey() });
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Configurations</h1>
          <p className="text-muted-foreground mt-1">Detection profiles for different aluminium profile types.</p>
        </div>
        <Button asChild data-testid="button-new-config">
          <Link href="/configs/new">
            <Plus className="h-4 w-4 mr-2" />
            New Config
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="border-border/50">
              <CardContent className="p-4">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-64" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !configs || configs.length === 0 ? (
        <Card className="border-dashed border-border/50">
          <CardContent className="py-16 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
              <Settings className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="font-mono text-sm uppercase tracking-wider text-muted-foreground">No configurations yet</p>
            <p className="text-sm text-muted-foreground mt-1">Create a config to customise AI detection behaviour.</p>
            <Button asChild className="mt-4" data-testid="button-first-config">
              <Link href="/configs/new">New Configuration</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {configs.map((config) => (
            <Card
              key={config.id}
              className="border-border/50 bg-card/50 hover:bg-card/80 transition-colors"
              data-testid={`card-config-${config.id}`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-sm" data-testid={`text-config-name-${config.id}`}>
                        {config.name}
                      </span>
                      {config.isDefault && (
                        <span className="inline-flex items-center gap-1 text-xs font-mono px-2 py-0.5 rounded-full border bg-primary/10 text-primary border-primary/30">
                          <Star className="h-2.5 w-2.5" />
                          Default
                        </span>
                      )}
                    </div>
                    {config.description && (
                      <p className="text-sm text-muted-foreground mt-1" data-testid={`text-config-desc-${config.id}`}>
                        {config.description}
                      </p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-xs font-mono text-muted-foreground">
                      {config.profileType && (
                        <span data-testid={`text-config-type-${config.id}`}>Type: {config.profileType}</span>
                      )}
                      <span data-testid={`text-config-sensitivity-${config.id}`}>
                        Sensitivity: {Math.round((config.sensitivity ?? 0.7) * 100)}%
                      </span>
                      <span data-testid={`text-config-confidence-${config.id}`}>
                        Min confidence: {Math.round((config.minConfidence ?? 0.6) * 100)}%
                      </span>
                    </div>
                    {config.extraPrompt && (
                      <p className="text-xs text-muted-foreground font-mono mt-1.5 truncate">
                        Prompt: {config.extraPrompt}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      asChild
                      className="text-muted-foreground hover:text-foreground"
                      data-testid={`button-edit-config-${config.id}`}
                    >
                      <Link href={`/configs/${config.id}`}>
                        <Pencil className="h-4 w-4" />
                      </Link>
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-destructive"
                          data-testid={`button-delete-config-${config.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete configuration?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete "{config.name}" and cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteConfig.mutate({ id: config.id })}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
