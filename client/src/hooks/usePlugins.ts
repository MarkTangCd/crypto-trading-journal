import { trpc } from "@/lib/trpc";
import type { PluginId } from "@shared/plugins";

/** Enabled state of the bundled plugins; nothing is enabled while loading. */
export function usePlugins() {
  const { data: state, isLoading } = trpc.plugin.state.useQuery();
  const isEnabled = (id: PluginId) =>
    state?.enabledPluginIds.includes(id) ?? false;
  return { isLoading, isEnabled, state };
}
