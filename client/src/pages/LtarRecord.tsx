import { Link, useParams } from "wouter";

// Stub until the record page lands (TASK-117).
export default function LtarRecord() {
  const { id } = useParams<{ id: string }>();
  return (
    <div className="space-y-2">
      <Link href="/ltar" className="text-label hover:text-foreground">
        ← ltar
      </Link>
      <h1 className="text-title">ltar record {id}</h1>
    </div>
  );
}
