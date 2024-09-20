import { useState } from "react";

import data from "@emoji-mart/data";
import Picker from "@emoji-mart/react";

import { EmojiIcon } from "./MessagesIcons";

const EmojiPicker = ({ inputRef, emojiSize = 24, emojiButtonSize = 36 }) => {
  const [showPicker, setShowPicker] = useState(false);

  function addEmojiToInput(emoji) {
    if (inputRef && inputRef.current) {
      const input = inputRef.current;
      const start = input.selectionStart ?? input.value.length; // Use selectionStart or add to end
      const end = input.selectionEnd ?? input.value.length;
      const text = input.value;

      // Insert the emoji at the cursor position or at the end if no selection
      const updatedText = text.slice(0, start) + emoji.native + text.slice(end);

      // Update the input field value and set cursor position
      input.value = updatedText;
      input.setSelectionRange(start + emoji.native.length, start + emoji.native.length);
    }
  }

  return (
    <button onClick={() => setShowPicker(!showPicker)} className="relative">
      <EmojiIcon />
      {showPicker && (
        <div className="absolute bottom-0 right-8">
          <Picker
            emojiButtonSize={emojiButtonSize}
            emojiSize={emojiSize}
            previewPosition={"none"}
            data={data}
            onEmojiSelect={(emoji) => addEmojiToInput(emoji)}
          />
        </div>
      )}
    </button>
  );
};

export default EmojiPicker;
