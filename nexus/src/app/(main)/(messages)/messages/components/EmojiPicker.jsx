import dynamic from "next/dynamic";
// The picker and its emoji list (a few hundred KB) load the first time someone opens it, not with every chat
const Picker = dynamic(() => import("@emoji-mart/react"), { ssr: false });
const data = async () => (await import("@emoji-mart/data")).default;
import { Smile } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const EmojiPicker = ({ inputRef, emojiSize = 24, emojiButtonSize = 36, showPicker, setShowPicker, newMessage, setNewMessage, align = "right" }) => {
  function addEmojiToInput(emoji) {
    if (inputRef && inputRef.current) {
      const input = inputRef.current;
      const start = input.selectionStart;
      const end = input.selectionEnd;
      const text = newMessage;

      // Insert the emoji at the cursor position
      const updatedText = text.slice(0, start) + emoji.native + text.slice(end);

      // Update the message
      setNewMessage(updatedText);

      // Set the cursor position after the newly added emoji
      setTimeout(() => {
        input.focus();
        const newCursorPos = start + emoji.native.length;
        input.setSelectionRange(newCursorPos, newCursorPos);
      }, 0);
    } else {
      // If input is not focused, add emoji at the end
      setNewMessage(newMessage + emoji.native);
    }
  }

  const variants = {
    hidden: { opacity: 0, y: 20 }, 
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
  };

  return (
    <div className="relative flex items-center">
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setShowPicker(!showPicker)}
        aria-label="Add an emoji"
        title="Add an emoji"
        aria-expanded={showPicker}
        className={`flex size-9 items-center justify-center rounded-full transition-colors hover:bg-blackLighter hover:text-white ${showPicker ? "bg-blackLighter text-white" : "text-white/60"}`}
      >
        <Smile className="size-5" strokeWidth={1.75} />
      </button>
      <AnimatePresence>
        {showPicker && (
          <motion.div
            className={`absolute bottom-full z-40 mb-4 overflow-hidden rounded-2xl border border-blackLighter shadow-2xl ${align === "left" ? "-left-2" : "-right-2"}`}
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={variants}
            transition={{ duration: 0.1, ease: "easeInOut" }}
          >
            <Picker
              onClickOutside={() => setShowPicker(false)}
              emojiButtonSize={emojiButtonSize}
              emojiSize={emojiSize}
              previewPosition={"none"}
              theme="dark"
              navPosition="bottom"
              searchPosition="sticky"
              skinTonePosition="none"
              maxFrequentRows={2}
              perLine={8}
              data={data}
              onEmojiSelect={(emoji) => addEmojiToInput(emoji)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EmojiPicker;
