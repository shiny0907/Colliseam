// In your notifications page
import NotificationTest from "@/app/(main)/ui/components/Notifications/notification-test";

// Add this inside your component's return statement
export default function NotificationCreate() {
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <NotificationTest className="no" />
    </div>
  );
}
