"use client";
import { toast } from "sonner";
import { useMessage } from "@/lib/store/zustand/messages";
import { createClient } from "@/utils/supabase/client";
import Dialog from "@/ui/ds/Dialog";

// Asks before deleting one of your messages, showing which one. (Editing happens in the message box, see ChatInput.)
export function DeleteAlert({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { actionMessage, optimisticDeleteMessage, addMessage } = useMessage((state) => state);

  const remove = async () => {
    onClose();
    if (!actionMessage?.id) return;
    optimisticDeleteMessage(actionMessage.id);
    const { error } = await createClient().from("chat_messages").delete().eq("id", actionMessage.id);
    if (error) {
      console.error("Error deleting message:", error);
      addMessage(actionMessage);
      toast.error("Couldn't delete the message. Try again.");
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Delete message?"
      footer={
        <>
          <button type="button" onClick={onClose} className="ds-btn ds-btn-tertiary">
            Cancel
          </button>
          <button type="button" onClick={remove} className="ds-btn ds-btn-danger">
            Delete
          </button>
        </>
      }
    >
      <p>It will be gone for everyone in this chat.</p>
      <div className="mt-3 flex justify-end">
        <p className="line-clamp-4 max-w-full whitespace-pre-wrap rounded-[20px] bg-primary px-4 py-2.5 text-white" style={{ wordBreak: "break-word" }}>
          {actionMessage?.content}
        </p>
      </div>
    </Dialog>
  );
}
