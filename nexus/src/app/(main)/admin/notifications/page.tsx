// In your notifications page
import NotificationTest from "@/app/(main)/ui/components/Notifications/notification-test";

// Force dynamic rendering to prevent build-time errors
export const dynamic = "force-dynamic";

// Add this inside your component's return statement
export default function NotificationCreate() {
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <NotificationTest className="" />
    </div>
  );
}
