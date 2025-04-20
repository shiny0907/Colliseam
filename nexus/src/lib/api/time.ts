export function formatDateTime(dateTimeStr: string) {
    try {
      if (!dateTimeStr || dateTimeStr === "No due date") return "No due date";
      
      const date = new Date(dateTimeStr);
      if (isNaN(date.getTime())) return dateTimeStr; // Return original if invalid
      
      // Get day abbreviation (Mon, Tue, Wed, etc.)
      const days = ["Sun", "Mon", "Tues", "Wed", "Thurs", "Fri", "Sat"];
      const dayName = days[date.getDay()];
      
      // Format time in 12-hour format with AM/PM
      let hours = date.getHours();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // Handle midnight (0 hours)
      const minutes = date.getMinutes().toString().padStart(2, '0');
      const timeStr = `${hours}:${minutes}${ampm}`;
      
      // Format date (e.g., Apr 20)
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const monthName = months[date.getMonth()];
      const day = date.getDate();
      
      return {
        dayTime: `${dayName} ${timeStr}`,
        date: `${monthName} ${day}`,
      };
    } catch (err) {
      console.error("Error formatting date:", err);
      return { dayTime: dateTimeStr, date: "" };
    }
  }
