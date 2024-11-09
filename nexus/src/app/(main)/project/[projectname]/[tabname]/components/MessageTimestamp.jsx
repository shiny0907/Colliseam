const formatDateTime = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();

  // Check if the date is today
  const isToday = date.getDate() === now.getDate() && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();

  // Check if the date is yesterday
  const isYesterday = date.getDate() === now.getDate() - 1 && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();

  if (isToday) {
    // Format as "Today at HH:MM AM/PM"
    return `Today at ${date.toLocaleTimeString([], { hour: "numeric", minute: "numeric", hour12: true })}`;
  } else if (isYesterday) {
    // Format as "Yesterday at HH:MM AM/PM"
    return `Yesterday at ${date.toLocaleTimeString([], { hour: "numeric", minute: "numeric", hour12: true })}`;
  } else {
    // Format as "MM/DD/YYYY HH:MM AM/PM"
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: "numeric", minute: "numeric", hour12: true })}`;
  }
};

const MessageTimestamp = ({ date }) => <span className="text-xs font-normal text-white/60">{formatDateTime(date)}</span>;

export default MessageTimestamp;
