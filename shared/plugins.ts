/**
 * Bundled plugins listed in the plugin marketplace. Each one stays hidden
 * until the trader turns it on; nav icons are mapped client-side by id.
 */
export const PLUGINS = [
  {
    id: "ltar",
    name: "LTAR",
    fullName: "长期活动记录 · long-term activity record",
    blurb:
      "按市场 × 交易日记录意愿方向与方向性表现，写下预期，次日给出验证。出自《投资的直觉》第 4 章。",
    path: "/ltar",
  },
] as const;

export type PluginId = (typeof PLUGINS)[number]["id"];

export const PLUGIN_IDS = PLUGINS.map(p => p.id) as [PluginId, ...PluginId[]];
