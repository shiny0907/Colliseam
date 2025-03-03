"use client";
import { useEffect, useState } from "react";
import { useUser } from "@/lib/store/user";
interface Event {
  owner: string;
  repo: string;
  eventType: string;
  timestamp: string;
  hasColliseam: boolean;
}

export default function GitHubConsole() {
  const [events, setEvents] = useState<Event[]>([]);
  const { user } = useUser();

  useEffect(() => {
    async function fetchEvents() {
      const response = await fetch(`/api/github/events?user_id=${user?.id}`);
      const data = await response.json();
      setEvents(data.events);
    }

    fetchEvents();
    const interval = setInterval(fetchEvents, 5000); // Refresh every 5 sec
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 p-6 text-white">
      <h1 className="mb-4 text-2xl font-bold">📡 Colliseam Webhook Console</h1>
      <div className="space-y-4">
        {events.length === 0 ? (
          <p className="text-gray-400">No events received yet...</p>
        ) : (
          events.map((event, index) => (
            <div key={index} className="rounded-md bg-gray-800 p-4">
              <p className="text-lg font-semibold">
                🔥 {event.owner}/{event.repo}
              </p>
              <p className="text-sm text-gray-400">{event.timestamp}</p>
              <p className={`mt-2 ${event.hasColliseam ? "text-green-400" : "text-red-400"}`}>
                {event.hasColliseam ? "✅ #Colliseam Detected!" : "❌ No #Colliseam"}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
