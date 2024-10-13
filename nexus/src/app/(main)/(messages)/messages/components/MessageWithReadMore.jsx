import { useState } from "react";
import LinesEllipsis from "react-lines-ellipsis";

const MessageWithReadMore = ({ text }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      {!expanded ? <LinesEllipsis text={text} maxLine="12" ellipsis="... " trimRight basedOn="letters" component="p" /> : <p>{text}</p>}

      {text.length > 100 && (
        <button className="hidden bg-black group-hover:block" onClick={() => setExpanded(!expanded)}>
          {expanded ? "Read less" : "Read more"}
        </button>
      )}
    </div>
  );
};

export default MessageWithReadMore;
