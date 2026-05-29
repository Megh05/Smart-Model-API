import { useState } from "react";
import { Link } from "wouter";
import {
  useListScans,
  useDeleteScan,
  getListScansQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Plus, Trash2, Eye, RefreshCw } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  processing: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  completed: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  failed: "bg-red-500/20 text-red-400 border-red-500/30",
};

export default function ScansList() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const queryClient = useQueryClient();

  const params =
    statusFilter !== "all"
      ? { status: statusFilter as "pending" | "processing" | "completed" | "failed" }
      : {};

  const { data: scans, isLoading, refetch } = useListScans(params, {
    query: { queryKey: getListScansQueryKey(params) },
  });

  const deleteScan = useDeleteScan({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListScansQueryKey() });
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Scans</h1>
          <p className="text-muted-foreground mt-1">All profile counting scan records.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button asChild data-testid="button-new-scan">
            <Link href="/scans/new">
              <Plus className="h-4 w-4 mr-2" />
              New Scan
            </Link>
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm font-mono text-muted-foreground uppercase tracking-wider">Filter:</span>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40 font-mono text-sm" data-testid="select-status-filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Card key={i} className="border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-16 w-16 rounded" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-6 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !scans || scans.length === 0 ? (
        <Card className="border-dashed border-border/50">
          <CardContent className="py-16 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
              <Eye className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="font-mono text-sm uppercase tracking-wider text-muted-foreground">No scans yet</p>
            <p className="text-sm text-muted-foreground mt-1">Upload an image to start counting profiles.</p>
            <Button asChild className="mt-4" data-testid="button-first-scan">
              <Link href="/scans/new">New Scan</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {scans.map((scan) => (
            <Card
              key={scan.id}
              className="border-border/50 bg-card/50 hover:bg-card/80 transition-colors"
              data-testid={`card-scan-${scan.id}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  {scan.imageBase64 ? (
                    <img
                      src={`data:image/jpeg;base64,${scan.imageBase64.slice(0, 20)}...` ? `data:image/jpeg;base64,${scan.imageBase64}` : ""}
                      alt="Scan preview"
                      className="h-16 w-16 object-cover rounded border border-border"
                      data-testid={`img-scan-${scan.id}`}
                    />
                  ) : (
                    <div className="h-16 w-16 rounded border border-border bg-muted flex items-center justify-center">
                      <Eye className="h-5 w-5 text-muted-foreground" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-sm font-semibold" data-testid={`text-scan-id-${scan.id}`}>
                        SCAN-{String(scan.id).padStart(4, "0")}
                      </span>
                      <span
                        className={`text-xs font-mono px-2 py-0.5 rounded-full border ${STATUS_COLORS[scan.status] ?? ""}`}
                        data-testid={`status-scan-${scan.id}`}
                      >
                        {scan.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground font-mono">
                      {scan.profileCount != null && (
                        <span data-testid={`text-count-${scan.id}`}>
                          Count: <strong className="text-foreground">{scan.profileCount}</strong>
                        </span>
                      )}
                      {scan.profileType && (
                        <span data-testid={`text-type-${scan.id}`}>{scan.profileType}</span>
                      )}
                      {scan.confidence != null && (
                        <span data-testid={`text-confidence-${scan.id}`}>
                          {(scan.confidence * 100).toFixed(0)}% conf.
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(scan.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-destructive"
                          data-testid={`button-delete-scan-${scan.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete scan?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete SCAN-{String(scan.id).padStart(4, "0")} and cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteScan.mutate({ id: scan.id })}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>

                {scan.aiAnalysis && (
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <p className="text-xs text-muted-foreground font-mono" data-testid={`text-analysis-${scan.id}`}>
                      {scan.aiAnalysis}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
