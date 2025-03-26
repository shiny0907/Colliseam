import { NextResponse } from "next/server";
import { OpenAIService } from "@/lib/services/openai";
import { GroqService } from "@/lib/services/groq";
import { TogetherService } from "@/lib/services/together";
import { createClient } from "@/utils/supabase/server";
import { AIModel } from "@/lib/services/types";
import { formatAIResponseToMarkdown } from "@/lib/services/mdx-ai";
import { CompletionResponse } from "@/lib/services/providers/base";

// Initialize services
const openai = new OpenAIService(process.env.OPENAI_API_KEY!);
const groq = new GroqService(process.env.GROQ_API_KEY!);
const together = new TogetherService();

// Token costs per 1k tokens for each model
const TOKEN_COSTS: Record<AIModel, number> = {
  // OpenAI
  "gpt-4-turbo-preview": 0.01,
  "gpt-4": 0.03,
  "gpt-3.5-turbo": 0.0015,
  "gpt-3.5-turbo-16k": 0.003,
  "dall-e-3": 0.02,
  "text-embedding-3-small": 0.00002,
  "text-embedding-3-large": 0.00013,
  // Groq
  "mixtral-8x7b-32768": 0.0007,
  "llama2-70b-4096": 0.0007,
  "gemma-7b-it": 0.0004,
  // Together
  "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo-128K": 0.0003,
};

// Rough token estimation based on character count
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

// Get the appropriate service based on the model
function getService(model: AIModel) {
  if (model.startsWith("gpt-") || model.startsWith("text-embedding-") || model === "dall-e-3") {
    return openai;
  }
  if (model.startsWith("mixtral-") || model.startsWith("llama2-") || model.startsWith("gemma-")) {
    return groq;
  }
  return together;
}

export async function POST(request: Request) {
  try {
    const { prompt, config, messages, format = true } = await request.json();
    console.log("Format", format);

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    // const supabase = createClient();
    // const { data } = await supabase.auth.getUser();

    // if (!data.user) {
    //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    // }

    // Check credits
    // const { data: user, error: creditError } = await supabase
    //   .from("users")
    //   .select("num_prompts, total_tokens_used, estimated_costs")
    //   .eq("id", data.user.id)
    //   .single();

    // if (creditError) {
    //   throw creditError;
    // }

    // if (user?.num_prompts === null || user.num_prompts <= 0) {
    //   return NextResponse.json({ error: "No credits remaining" }, { status: 403 });
    // }

    // Get the appropriate service
    const model = (config?.model || "gpt-4-turbo-preview") as AIModel;
    const service = getService(model);

    // Format messages for the AI service - exclude files and timestamp
    const formattedMessages = [
      // Add system message first if provided
      ...(config?.system_prompt ? [{ role: "system", content: config.system_prompt }] : []),
      // Add conversation history
      ...(messages?.map((msg: any) => ({
        role: msg.role,
        content: msg.content,
      })) || []),
      // Add the current prompt
      {
        role: "user",
        content: prompt,
      },
    ];

    // console.log('API Route - System prompt:', config?.system_prompt);
    // console.log('API Route - Formatted messages:', JSON.stringify(formattedMessages, null, 2));

    // Generate completion with conversation history
    const content = await service.generateCompletion(prompt, {
      ...config,
      model,
      messages: formattedMessages,
    });

    // Estimate token usage and cost
    const promptTokens = estimateTokens(prompt);
    const completionTokens = estimateTokens(content || "");
    const totalTokens = promptTokens + completionTokens;
    const estimatedCost = (totalTokens / 1000) * (TOKEN_COSTS[model] || 0);

    // Record usage history
    // const { error: historyError } = await supabase.from("ai_usage_history").insert({
    //   // @ts-expect-error
    //   user_id: data.user.id,
    //   prompt,
    //   response: content || "",
    //   model,
    //   provider: model.split("/")[0], // Extract provider from model name
    //   estimated_tokens: totalTokens,
    //   estimated_cost: estimatedCost,
    // });

    // if (historyError) {
    //   console.error("Error recording usage history:", historyError);
    // }

    // Update user's remaining prompts
    // const { error: updateError } = await supabase
    //   .from("users")
    //   .update({
    //     num_prompts: user.num_prompts - 1, // @ts-expect-error
    //     total_tokens_used: (user.total_tokens_used || 0) + totalTokens, // @ts-expect-error
    //     estimated_costs: (user.estimated_costs || 0) + estimatedCost,
    //   })
    //   .eq("id", data.user.id);

    // if (updateError) {
    //   console.error("Error updating user credits:", updateError);
    // }

    // Transform AI response to match CompletionResponse interface
    const completionResponse: CompletionResponse = {
      content: content || "",
      usage: {
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens,
      },
    };
    // console.log("Completion Response:", completionResponse)
    // Format the response as Markdown
    const markdownResponse = format ? await formatAIResponseToMarkdown(completionResponse.content) : completionResponse.content;
    // console.log("Completion Response Processed:", markdownResponse);

    return NextResponse.json({ result: markdownResponse });
  } catch (error) {
    console.error("AI completion error:", error);
    return NextResponse.json({ error: "Failed to generate completion" }, { status: 500 });
  }
}
