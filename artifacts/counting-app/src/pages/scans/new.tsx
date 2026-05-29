import { useState, useRef } from "react";
import { useLocation } from "wouter";
import {
  useCreateScan,
  useAnalyzeScan,
  useListConfigs,
  getListScansQueryKey,
  getListConfigsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, ImageIcon, Cpu, ChevronRight } from "lucide-react";

const PROFILE_TYPES = [
  "T-section",
  "U-channel",
  "Hollow tube",
  "Flat bar",
  "I-beam",
  "Angle",
  "Custom extrusion",
];

export default function NewScan() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [imageBase64, setImageBase64] = useState<string>("");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [profileType, setProfileType] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [configId, setConfigId] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const [stage, setStage] = useState<"upload" | "analyzing">("upload");

  const { data: configs } = useListConfigs({
    query: { queryKey: getListConfigsQueryKey() },
  });

  const createScan = useCreateScan();
  const analyzeScan = useAnalyzeScan();

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImagePreview(result);
      // Strip the data URL prefix to get raw base64
      const base64 = result.split(",")[1] ?? "";
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageBase64) return;

    setStage("analyzing");

    createScan.mutate(
      {
        data: {
          imageBase64,
          profileType: profileType || undefined,
          notes: notes || undefined,
          configId: configId ? parseInt(configId, 10) : undefined,
        },
      },
      {
        onSuccess: (scan) => {
          queryClient.invalidateQueries({ queryKey: getListScansQueryKey() });
          // Trigger AI analysis immediately
          analyzeScan.mutate(
            { id: scan.id },
            {
              onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getListScansQueryKey() });
                setLocation("/scans");
              },
              onError: () => {
                setLocation("/scans");
              },
            }
          );
        },
        onError: () => {
          setStage("upload");
        },
      }
    );
  };

  const isPending = createScan.isPending || analyzeScan.isPending || stage === "analyzing";

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">New Scan</h1>
        <p className="text-muted-foreground mt-1">Upload an image for AI-powered profile counting.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Image upload zone */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-mono uppercase tracking-wider">Image</CardTitle>
            <CardDescription>Upload a photo of the aluminium profile bundle.</CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className={`relative rounded border-2 border-dashed transition-colors cursor-pointer ${
                isDragging
                  ? "border-primary bg-primary/5"
                  : imagePreview
                  ? "border-border/50"
                  : "border-border/50 hover:border-primary/50 hover:bg-muted/30"
              }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              data-testid="input-image-drop"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
                data-testid="input-file"
              />
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full max-h-72 object-contain rounded"
                    data-testid="img-preview"
                  />
                  <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors rounded flex items-center justify-center">
                    <div className="opacity-0 hover:opacity-100 transition-opacity">
                      <div className="bg-background/90 rounded px-3 py-1.5 text-sm font-mono flex items-center gap-2">
                        <Upload className="h-3 w-3" />
                        Change image
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-14 flex flex-col items-center justify-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                    <ImageIcon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-mono font-medium">Drop image here or click to browse</p>
                    <p className="text-xs text-muted-foreground mt-1">JPG, PNG, WebP up to 20MB</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Options */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-mono uppercase tracking-wider">Options</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                  Profile Type
                </Label>
                <Select value={profileType} onValueChange={setProfileType}>
                  <SelectTrigger data-testid="select-profile-type">
                    <SelectValue placeholder="Auto-detect" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto-detect</SelectItem>
                    {PROFILE_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                  Detection Config
                </Label>
                <Select value={configId} onValueChange={setConfigId}>
                  <SelectTrigger data-testid="select-config">
                    <SelectValue placeholder="Default" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default</SelectItem>
                    {configs?.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                Notes (optional)
              </Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional context about this scan..."
                rows={2}
                data-testid="input-notes"
              />
            </div>
          </CardContent>
        </Card>

        <Button
          type="submit"
          disabled={!imageBase64 || isPending}
          className="w-full h-11 font-mono text-sm uppercase tracking-wider"
          data-testid="button-submit-scan"
        >
          {isPending ? (
            <span className="flex items-center gap-2">
              <Cpu className="h-4 w-4 animate-pulse" />
              {stage === "analyzing" ? "AI Analysing..." : "Uploading..."}
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <ChevronRight className="h-4 w-4" />
              Analyse with AI
            </span>
          )}
        </Button>
      </form>
    </div>
  );
}
