"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { ServerMDX } from "@/components/mdx/ServerMDX";
import { MDXRenderer } from "@/components/mdx/MDXRenderer";

interface UsageHistory {
  id: string;
  created_at: string;
  prompt: string;
  response: string;
  model: string;
  provider: string;
  tokens_used: number;
  cost: number;
}

export default function AIHistoryPage() {
  const [history, setHistory] = useState<UsageHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch("/api/ai/history");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch history");
      }
      setHistory(data.history);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-lg text-white">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-lg text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full px-4 py-8">
      <div className="mb-8">
        <div className="mb-4 flex items-center">
          <a
            href="/tools"
            className="mr-4 flex items-center text-gray-400 hover:text-white"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            <span className="ml-2">Back to Studio</span>
          </a>
        </div>
        <h1 className="text-3xl font-bold text-white">AI Usage History</h1>
        <p className="mt-2 text-gray-400">View your recent AI interactions and credit usage</p>
      </div>

      <div className="rounded-lg border border-blackLighter bg-blackLight p-6 shadow-lg">
        {history.length === 0 ? (
          <div className="text-center text-gray-400">No usage history found</div>
        ) : (
          <div className="space-y-4">
            {history.map((item) => (
              <div key={item.id} className="rounded-lg border border-blackLighter bg-blackLight p-4 hover:border-gray-600">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="text-sm text-gray-400">{format(new Date(item.created_at), "MMM d, yyyy HH:mm")}</div>
                    <div className="flex space-x-4 text-sm text-gray-400">
                      <span>{item.model}</span>
                      <span>{item.provider}</span>
                      <span>{item.tokens_used.toLocaleString()} tokens</span>
                      <span>${item.cost.toFixed(4)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setExpandedItem(expandedItem === item.id ? null : item.id)}
                    className="text-sm text-blue-400 hover:text-blue-300"
                  >
                    {expandedItem === item.id ? "Hide Details" : "Show Details"}
                  </button>
                </div>

                {expandedItem === item.id && (
                  <div className="mt-4 space-y-4">
                    <div>
                      <div className="text-sm font-semibold text-gray-400">Prompt:</div>
                      <div className="mt-1 rounded-md bg-blackLighter p-3">
                        <MDXRenderer source={item.prompt} />
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-gray-400">Response:</div>
                      <div className="scrollbar-thin mt-1 h-56 overflow-y-auto rounded-md bg-blackLighter p-3">
                        <MDXRenderer source={item.response} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
