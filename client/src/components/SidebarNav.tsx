import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { PLUGINS, type PluginId } from "@shared/plugins";
import {
  BarChart3,
  Blocks,
  BookOpen,
  ChevronRight,
  FileText,
  Flag,
  Layers,
  NotebookPen,
  NotebookTabs,
  Settings,
  Telescope,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

export type NavLeaf = { icon: LucideIcon; label: string; path: string };
type NavGroup = { icon: LucideIcon; label: string; children: NavLeaf[] };
export type NavEntry = NavLeaf | NavGroup;

const PLUGIN_ICONS: Record<PluginId, LucideIcon> = { ltar: NotebookTabs };

// Enabled plugins live under Market, in catalogue order; the group is
// dropped entirely while it has no children.
export function buildNavEntries(
  isEnabled: (id: PluginId) => boolean
): NavEntry[] {
  const marketItems = PLUGINS.filter(p => isEnabled(p.id)).map(p => ({
    icon: PLUGIN_ICONS[p.id],
    label: p.name,
    path: p.path,
  }));
  return [
    { icon: BarChart3, label: "Dashboard", path: "/" },
    { icon: Flag, label: "Goals", path: "/goals" },
    {
      icon: Layers,
      label: "Trading",
      children: [
        { icon: NotebookPen, label: "Plans", path: "/plans" },
        { icon: FileText, label: "Trades", path: "/trades" },
        { icon: BookOpen, label: "Journal", path: "/journal" },
      ],
    },
    ...(marketItems.length > 0
      ? [{ icon: Telescope, label: "Market", children: marketItems }]
      : []),
    { icon: Wallet, label: "Accounts", path: "/accounts" },
    { icon: Wrench, label: "Tools", path: "/tools" },
    { icon: Blocks, label: "Plugins", path: "/plugins" },
    { icon: Settings, label: "Settings", path: "/settings" },
  ];
}

function isGroup(entry: NavEntry): entry is NavGroup {
  return "children" in entry;
}

// Pick the leaf whose path is the longest prefix of the current location,
// so Trades stays active on detail pages like `/trades/:id`.
export function findActiveLeaf(
  entries: NavEntry[],
  location: string
): NavLeaf | null {
  return entries
    .flatMap(entry => (isGroup(entry) ? entry.children : [entry]))
    .filter(leaf =>
      leaf.path === "/"
        ? location === "/"
        : location === leaf.path || location.startsWith(leaf.path + "/")
    )
    .reduce<NavLeaf | null>(
      (best, leaf) =>
        best && best.path.length >= leaf.path.length ? best : leaf,
      null
    );
}

export function SidebarNav({
  entries,
  activeLeaf,
}: {
  entries: NavEntry[];
  activeLeaf: NavLeaf | null;
}) {
  const [, setLocation] = useLocation();
  const { state, setOpen } = useSidebar();
  const [closedGroups, setClosedGroups] = useState<Set<string>>(new Set());

  const toggleGroup = (label: string) => {
    // Sub-items are hidden in icon mode, so expand the sidebar instead.
    if (state === "collapsed") {
      setOpen(true);
      setClosedGroups(prev => new Set([...prev].filter(l => l !== label)));
      return;
    }
    setClosedGroups(prev => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  return (
    <SidebarMenu className="px-2 py-1">
      {entries.map(entry => {
        if (!isGroup(entry)) {
          const isActive = entry === activeLeaf;
          return (
            <SidebarMenuItem key={entry.path}>
              <SidebarMenuButton
                isActive={isActive}
                onClick={() => setLocation(entry.path)}
                tooltip={entry.label}
                className="h-10 transition-all font-normal"
              >
                <entry.icon
                  className={`h-4 w-4 ${isActive ? "text-primary" : ""}`}
                />
                <span>{entry.label}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        }

        const isOpen = state === "expanded" && !closedGroups.has(entry.label);
        const containsActive = entry.children.some(c => c === activeLeaf);
        // Surface the active child on its parent while the group is folded.
        const isParentActive = containsActive && !isOpen;
        return (
          <SidebarMenuItem key={entry.label}>
            <SidebarMenuButton
              isActive={isParentActive}
              onClick={() => toggleGroup(entry.label)}
              tooltip={entry.label}
              aria-expanded={isOpen}
              className="h-10 transition-all font-normal"
            >
              <entry.icon
                className={`h-4 w-4 ${isParentActive ? "text-primary" : ""}`}
              />
              <span>{entry.label}</span>
              <ChevronRight
                className={`ml-auto h-4 w-4 transition-transform ${isOpen ? "rotate-90" : ""}`}
              />
            </SidebarMenuButton>
            {isOpen && (
              <SidebarMenuSub>
                {entry.children.map(child => {
                  const isActive = child === activeLeaf;
                  return (
                    <SidebarMenuSubItem key={child.path}>
                      <SidebarMenuSubButton
                        asChild
                        isActive={isActive}
                        className="h-9"
                      >
                        <button
                          type="button"
                          className="w-full"
                          onClick={() => setLocation(child.path)}
                        >
                          <child.icon
                            className={`h-4 w-4 ${isActive ? "text-primary" : ""}`}
                          />
                          <span>{child.label}</span>
                        </button>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  );
                })}
              </SidebarMenuSub>
            )}
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}
