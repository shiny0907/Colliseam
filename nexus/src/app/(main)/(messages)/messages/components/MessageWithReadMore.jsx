"use client";
import { useState } from "react";

const MessageWithReadMore = ({ text, isEdit, isSender }) => {
  const [expanded, setExpanded] = useState(false);

  // Check if text is long enough to need truncation (more than ~500 characters)
  const needsTruncation = text && text.length > 500;

  return (
    <div className={`${isSender ? "flex-row-reverse" : "flex-row"} flex`}>
      {!expanded ? (
        <div>
          {needsTruncation ? (
            <>
              <p className="whitespace-pre-wrap">{text.substring(0, 500)}...</p>
              <span className="cursor-pointer text-sm text-white/75 hover:underline" onClick={() => setExpanded(true)}>
                Read more
              </span>
            </>
          ) : (
            <p className="whitespace-pre-wrap">{text}</p>
          )}
        </div>
      ) : (
        <div>
          <p className="whitespace-pre-wrap">{text}</p>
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
