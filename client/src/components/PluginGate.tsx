import { usePlugins } from "@/hooks/usePlugins";
import { PLUGINS, type PluginId } from "@shared/plugins";
import { Loader2 } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

/** A disabled plugin's routes send the trader to the marketplace. */
export default function PluginGate({
  pluginId,
  children,
}: {
  pluginId: PluginId;
  children: ReactNode;
}) {
  const { isLoading, isEnabled } = usePlugins();
  const [, setLocation] = useLocation();
  const blocked = !isLoading && !isEnabled(pluginId);

  useEffect(() => {
    if (!blocked) return;
    const plugin = PLUGINS.find(p => p.id === pluginId);
    toast(`${plugin?.name ?? pluginId} 未启用`);
    setLocation("/plugins");
  }, [blocked, pluginId, setLocation]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2
          className="h-6 w-6 animate-spin text-foreground"
          aria-label="loading"
        />
      </div>
    );
  }
  return blocked ? null : <>{children}</>;
}
