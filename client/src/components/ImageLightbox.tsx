import { Dialog, DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";

/**
 * Full-viewport view of one image at its natural size, scaled down only to
 * fit. Esc or a click anywhere closes it.
 */
export function ImageLightbox({
  image,
  onClose,
}: {
  image: { src: string; alt: string } | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={image !== null} onOpenChange={open => !open && onClose()}>
      <DialogPortal>
        <DialogOverlay className="bg-background/95" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onClick={onClose}
          className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center p-4 outline-none"
        >
          <DialogPrimitive.Title className="sr-only">
            {image?.alt || "image"}
          </DialogPrimitive.Title>
          {image && (
            <img
              src={image.src}
              alt={image.alt}
              className="max-h-full max-w-full border border-[var(--mist)] object-contain"
            />
          )}
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
