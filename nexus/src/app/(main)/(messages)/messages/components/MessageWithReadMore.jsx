"use client";
import { useState } from "react";
import { withMentions } from "@/ui/ds/Mentions";

const MessageWithReadMore = ({ text, isEdit, isSender }) => {
  const [expanded, setExpanded] = useState(false);

  // Check if text is long enough to need truncation (more than ~500 characters)
  const needsTruncation = text && text.length > 500;
  // @mentions: white on your own blue bubbles, link blue on the others
  const link = isSender ? "font-semibold text-white underline underline-offset-2" : "font-medium text-[#8FB4FF] hover:underline";

  return (
    <div className={`${isSender ? "flex-row-reverse" : "flex-row"} flex`}>
      {!expanded ? (
        <div>
          {needsTruncation ? (
            <>
              <p className="whitespace-pre-wrap">{withMentions(text.substring(0, 500), link)}...</p>
              <span className="cursor-pointer text-sm text-white/75 hover:underline" onClick={() => setExpanded(true)}>
                Read more
              </span>
            </>
          ) : (
            <p className="whitespace-pre-wrap">{withMentions(text, link)}</p>
          )}
        </div>
      ) : (
        <div>
          <p className="whitespace-pre-wrap">{withMentions(text, link)}</p>
          {needsTruncation && (
            <span className="cursor-pointer text-sm text-white/75 hover:underline" onClick={() => setExpanded(false)}>
              Read less
            </span>
          )}
          {isEdit && <p className="text-xs">(Edited)</p>}
        </div>
      )}
    </div>
  );
};

export default MessageWithReadMore;
