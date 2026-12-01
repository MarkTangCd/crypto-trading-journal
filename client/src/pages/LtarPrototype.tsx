// PROTOTYPE (TASK-109, branch prototype/ltar-ui). Three variants of the LTAR
// record page on /ltar/:id, with /ltar and /plugins alongside, switched by
// ?variant=A|B|C and the floating bar. In-memory data only; a reload reseeds
// and turns the plugin off again. Not for merge.
import {
  ListPage,
  PluginsPage,
  PrototypeSwitcher,
  usePluginGate,
  useVariant,
} from "@/components/ltar-prototype/shared";
import { useLtar } from "@/components/ltar-prototype/store";
import { RecordA } from "@/components/ltar-prototype/VariantA";
import { RecordB } from "@/components/ltar-prototype/VariantB";
import { RecordC } from "@/components/ltar-prototype/VariantC";
import { useRoute } from "wouter";

function LtarPages() {
  const variant = useVariant();
  const enabled = usePluginGate("ltar");
  const { records } = useLtar();
  const [isRecord, params] = useRoute<{ id: string }>("/ltar/:id");
  if (!enabled) return null;
  if (!isRecord) return <ListPage heroRate={variant === "A"} />;
  const rec = records.find(r => r.id === Number(params.id));
  if (!rec) return <p className="text-sm">record not found.</p>;
  if (variant === "B") return <RecordB key={rec.id} rec={rec} />;
  if (variant === "C") return <RecordC key={rec.id} rec={rec} />;
  return <RecordA key={rec.id} rec={rec} />;
}

export default function LtarPrototype() {
  const [isPlugins] = useRoute("/plugins");
  return (
    <>
      {isPlugins ? <PluginsPage /> : <LtarPages />}
      <PrototypeSwitcher />
    </>
  );
}
