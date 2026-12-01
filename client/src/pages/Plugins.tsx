import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { PLUGINS } from "@shared/plugins";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";

export default function Plugins() {
  const utils = trpc.useUtils();
  const { data: state, isLoading } = trpc.plugin.state.useQuery();

  // The switch flips at once; a failed save puts it back.
  const setEnabled = trpc.plugin.setEnabled.useMutation({
    onMutate: async ({ pluginId, enabled }) => {
      await utils.plugin.state.cancel();
      const previous = utils.plugin.state.getData();
      utils.plugin.state.setData(undefined, current =>
        current
          ? {
              ...current,
              enabledPluginIds: enabled
                ? [...current.enabledPluginIds, pluginId]
                : current.enabledPluginIds.filter(id => id !== pluginId),
            }
          : current
      );
      return { previous };
    },
    onError: (error, _input, context) => {
      utils.plugin.state.setData(undefined, context?.previous);
      toast.error(error.message || "failed to save plugin");
    },
    onSettled: () => utils.plugin.state.invalidate(),
  });

  return (
    <div className="space-y-12 max-w-3xl">
      <header className="space-y-2">
        <h1 className="text-title">plugins</h1>
        <p className="text-label">
          bundled with the journal · off until you turn them on · turning one
          off hides it and keeps its data
        </p>
      </header>
      {isLoading || !state ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2
            className="h-6 w-6 animate-spin text-foreground"
            aria-label="loading"
          />
        </div>
      ) : (
        <ul className="border-t border-border">
          {PLUGINS.map(plugin => {
            const on = state.enabledPluginIds.includes(plugin.id);
            return (
              <li
                key={plugin.id}
                className="grid grid-cols-[1fr_auto] gap-x-8 gap-y-3 py-6 border-b border-border"
              >
                <div className="space-y-1">
                  <p className="text-heading">{plugin.name}</p>
                  <p className="text-label">{plugin.fullName}</p>
                </div>
                <PluginSwitch
                  on={on}
                  label={plugin.name}
                  onToggle={() =>
                    setEnabled.mutate({ pluginId: plugin.id, enabled: !on })
                  }
                />
                <p lang="zh" className="text-sm leading-relaxed max-w-[60ch]">
                  {plugin.blurb}
                </p>
                <p className="text-label tabular-nums self-end text-right">
                  {on ? (
                    <Link
                      href={plugin.path}
                      className="hover:text-foreground underline-offset-4 hover:underline"
                    >
                      open →
                    </Link>
                  ) : (
                    `${state.recordCounts[plugin.id]} records kept`
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function PluginSwitch({
  on,
  label,
  onToggle,
}: {
  on: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`${label} plugin`}
      onClick={onToggle}
      className="flex items-center gap-3 text-sm self-start focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-foreground"
    >
      <span
        aria-hidden
        className={cn(
          "relative h-4 w-8 border border-foreground transition-colors",
          on && "bg-foreground"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-2.5 w-2.5 transition-[left] duration-150",
            on ? "left-[1.1rem] bg-background" : "left-0.5 bg-foreground"
          )}
        />
      </span>
      <span className="w-6 tabular-nums">{on ? "on" : "off"}</span>
    </button>
  );
}
