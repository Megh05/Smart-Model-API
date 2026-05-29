import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useCreateConfig,
  getListConfigsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeft, Save } from "lucide-react";
import { Link } from "wouter";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  profileType: z.string().optional(),
  sensitivity: z.number().min(0).max(1),
  minConfidence: z.number().min(0).max(1),
  extraPrompt: z.string().optional(),
  isDefault: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

const PROFILE_TYPES = [
  "T-section",
  "U-channel",
  "Hollow tube",
  "Flat bar",
  "I-beam",
  "Angle",
  "Custom extrusion",
];

export default function NewConfig() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      profileType: "",
      sensitivity: 0.7,
      minConfidence: 0.6,
      extraPrompt: "",
      isDefault: false,
    },
  });

  const createConfig = useCreateConfig();

  const onSubmit = (values: FormValues) => {
    createConfig.mutate(
      {
        data: {
          name: values.name,
          description: values.description || undefined,
          profileType: values.profileType || undefined,
          sensitivity: values.sensitivity,
          minConfidence: values.minConfidence,
          extraPrompt: values.extraPrompt || undefined,
          isDefault: values.isDefault,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListConfigsQueryKey() });
          setLocation("/configs");
        },
      }
    );
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild data-testid="button-back">
          <Link href="/configs">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New Configuration</h1>
          <p className="text-muted-foreground mt-1">Customise AI detection parameters for a profile type.</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-mono uppercase tracking-wider">Identity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Hollow Tube High-sensitivity" {...field} data-testid="input-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Optional description..." rows={2} {...field} data-testid="input-description" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="profileType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Profile Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? ""}>
                      <FormControl>
                        <SelectTrigger data-testid="select-profile-type">
                          <SelectValue placeholder="Any type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="any">Any type</SelectItem>
                        {PROFILE_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-mono uppercase tracking-wider">Detection Parameters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="sensitivity"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Sensitivity</FormLabel>
                      <span className="text-sm font-mono text-primary" data-testid="text-sensitivity-value">
                        {Math.round(field.value * 100)}%
                      </span>
                    </div>
                    <FormControl>
                      <Slider
                        min={0}
                        max={1}
                        step={0.05}
                        value={[field.value]}
                        onValueChange={([v]) => field.onChange(v)}
                        data-testid="slider-sensitivity"
                      />
                    </FormControl>
                    <FormDescription className="text-xs text-muted-foreground">
                      Higher values count more profiles including partially visible ones.
                    </FormDescription>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="minConfidence"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Min Confidence</FormLabel>
                      <span className="text-sm font-mono text-primary" data-testid="text-confidence-value">
                        {Math.round(field.value * 100)}%
                      </span>
                    </div>
                    <FormControl>
                      <Slider
                        min={0}
                        max={1}
                        step={0.05}
                        value={[field.value]}
                        onValueChange={([v]) => field.onChange(v)}
                        data-testid="slider-confidence"
                      />
                    </FormControl>
                    <FormDescription className="text-xs text-muted-foreground">
                      Minimum AI confidence required to accept a count result.
                    </FormDescription>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-mono uppercase tracking-wider">Advanced</CardTitle>
              <CardDescription>Provide extra instructions to guide the AI model.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="extraPrompt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Custom AI Instructions</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g. Profiles are always stacked in rows of 10. Ignore reflections from the overhead lighting."
                        rows={3}
                        {...field}
                        data-testid="input-extra-prompt"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="isDefault"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-md border border-border/50 p-3">
                    <div>
                      <FormLabel className="text-sm font-mono">Set as default</FormLabel>
                      <FormDescription className="text-xs text-muted-foreground">
                        Use this config for all new scans unless overridden.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-is-default"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Button
            type="submit"
            disabled={createConfig.isPending}
            className="w-full h-11 font-mono text-sm uppercase tracking-wider"
            data-testid="button-save-config"
          >
            <Save className="h-4 w-4 mr-2" />
            {createConfig.isPending ? "Saving..." : "Save Configuration"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
