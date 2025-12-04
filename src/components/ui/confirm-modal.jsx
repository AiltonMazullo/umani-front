"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";

function ConfirmModal({ open, onOpenChange, title, description, onConfirm, loading }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm rounded-xl bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.16)] focus:outline-none">
          <div className="mb-2">
            <Dialog.Title className="text-lg font-semibold text-[#111827]">{title}</Dialog.Title>
            {description ? (
              <Dialog.Description className="mt-1 text-sm text-[#6b7280]">{description}</Dialog.Description>
            ) : null}
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Dialog.Close asChild>
              <Button variant="ghost" className="cursor-pointer">Cancelar</Button>
            </Dialog.Close>
            <Button
              variant="ghost"
              className="cursor-pointer inline-flex items-center justify-center rounded-md border border-red-300 text-red-600 px-4 py-2 text-sm font-medium hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed"
              disabled={loading}
              onClick={onConfirm}
            >
              {loading ? (
                <div className="flex justify-center items-center">
                  <div
                    className="h-5 w-5 animate-spin rounded-full border-4 border-solid"
                    style={{ borderColor: "#dc2626", borderTopColor: "transparent" }}
                    aria-label="Carregando"
                    role="status"
                  />
                </div>
              ) : null}
              Confirmar
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export { ConfirmModal };
