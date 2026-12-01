import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

/**
 * Writes to one LTAR record. `update` is for structured fields and refreshes
 * the record and the list; `autosave` is for rich text and only reports the
 * save time, since refetching would race the editor's pending keystrokes.
 */
export function useLtarUpdate(
  recordId: number,
  onSaved: (updatedAt: Date) => void
) {
  const utils = trpc.useUtils();
  const onError = (error: { message: string }) =>
    toast.error(error.message || "failed to save record");

  const update = trpc.ltar.update.useMutation({
    // Returned so mutateAsync resolves once the record is refetched.
    onSuccess: ({ updatedAt }) => {
      onSaved(updatedAt);
      return Promise.all([
        utils.ltar.get.invalidate({ id: recordId }),
        utils.ltar.list.invalidate(),
      ]);
    },
    onError,
  });

  const autosave = trpc.ltar.update.useMutation({
    onSuccess: ({ updatedAt }) => onSaved(updatedAt),
    onError,
  });

  return { update, autosave };
}
