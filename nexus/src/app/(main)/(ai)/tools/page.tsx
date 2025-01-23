"use client";

import { useState, useEffect } from "react";
import { useAI } from "@/hooks/useAI";
import { AIModelSelector } from "@/components/ai/AIModelSelector";
import { UnifiedAIConfig } from "@/lib/services/unified-ai";
import { Textarea } from "@/components/ui/textarea";
import { MDXRenderer } from "@/components/mdx/MDXRenderer";

export default function AIToolsPage() {
  const { generateCompletion, isLoading, error } = useAI();
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [credits, setCredits] = useState<number | null>(null);
  const [config, setConfig] = useState<UnifiedAIConfig>({
    provider: "groq",
    model: "mixtral-8x7b-32768",
    temperature: 0.7,
  });

  useEffect(() => {
    checkCredits();
  }, []);

  const checkCredits = async () => {
    try {
      const response = await fetch("/api/ai/credits");
      const data = await response.json();
      if (response.ok) {
        setCredits(data.credits);
      }
    } catch (err) {
      console.error("Error checking credits:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    try {
      // Check and update credits
      const creditResponse = await fetch("/api/ai/credits", {
        method: "POST",
      });
      const creditData = await creditResponse.json();

      if (!creditResponse.ok) {
        throw new Error(creditData.error || "Failed to update credits");
      }

      setCredits(creditData.creditsRemaining);

      // Generate completion
      const result = await generateCompletion(prompt, config);
      setResponse(result.content || "No response received");
    } catch (err) {
      console.error("Error:", err);
      setResponse(err instanceof Error ? err.message : "An error occurred");
    }
  };

  return (
    <div className="mx-auto w-full px-4 py-8">
      <div className="mb-8 flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <h1 className="text-3xl font-bold text-white">NexAI Assistant Studio</h1>
        <div className="flex items-center space-x-6">
          <div className="rounded-lg border border-blackLighter bg-blackLight px-4 py-2">
            <div className="text-sm text-gray-400">Credits remaining</div>
            <div className={`text-xl font-bold ${credits === 0 ? "text-red-500" : "text-white"}`}>{credits !== null ? credits : "..."}</div>
          </div>
          <a
            href="/history"
            className="flex items-center rounded-lg border border-blackLighter bg-blackLight px-4 py-2 text-sm text-white hover:bg-blackLighter"
          >
            View History
          </a>
        </div>
      </div>

      <div className="grid w-full grid-cols-1 gap-8 md:grid-cols-3">
        <div className="sticky top-0 space-y-6 md:col-span-1">
          <div className="rounded-lg border border-blackLighter bg-blackLight p-6 shadow-lg">
            <h2 className="mb-4 text-xl font-semibold text-white">Model Configuration</h2>
            <AIModelSelector 
              onConfigChange={setConfig} 
              defaultProvider={config.provider} 
              defaultTemperature={config.temperature} 
            />
          </div>

          <div className="rounded-lg border border-blackLighter bg-blackLight p-6 shadow-lg">
            <h2 className="mb-4 text-xl font-semibold text-white">Prompt</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Enter your prompt here..."
                className="border-blackLighter-2 min-h-[120px] border-blackLighter bg-blackLight text-white placeholder:text-white focus:outline-none focus:ring-0"
                disabled={credits === 0}
              />
              <button
                type="submit"
                disabled={isLoading || !prompt.trim() || credits === 0}
                className={`w-full rounded-md px-4 py-2 text-white ${
                  isLoading || !prompt.trim() || credits === 0 ? "cursor-not-allowed bg-gray-600" : "bg-primary hover:bg-primaryHover"
                }`}
              >
                {credits === 0 ? "No credits remaining" : isLoading ? "Generating..." : "Generate Response"}
              </button>
              {credits === 0 && (
                <p className="text-center text-sm text-red-400">You have used all your available credits. Contact support to get more credits.</p>
              )}
            </form>
          </div>
        </div>

        <div className="rounded-lg border border-blackLighter bg-blackLight p-6 shadow-lg md:col-span-2">
          <h2 className="mb-4 text-xl font-semibold text-white">Response</h2>
          {error && <div className="mb-4 rounded-md border border-red-700 bg-red-900/50 p-4 text-red-200">{error}</div>}
          <div className="prose prose-invert max-w-none">
            {response ? <MDXRenderer source={response} /> : <div className="italic text-gray-400">Response will appear here...</div>}
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-lg border border-blackLighter bg-blackLight p-6 shadow-lg">
        <h2 className="mb-4 text-xl font-semibold text-white">Current Configuration</h2>
        <pre className="overflow-auto rounded-md bg-gray-900 p-4 text-white">{JSON.stringify(config, null, 2)}</pre>
      </div>
    </div>
  );
}