import { NextResponse } from 'next/server';
import { TogetherService } from '@/lib/services/together';
import { createClient } from '@/utils/supabase/server';
import { formatAIResponseToMarkdown } from '@/lib/services/mdx-ai';
import { CompletionResponse } from '@/lib/services/providers/base';

const service = new TogetherService();

// Rough token cost estimation for Together AI models
const TOKEN_COSTS = {
  'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo-128K': 0.0001,
} as const;

// Rough token estimation based on character count
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

export async function POST(request: Request) {
  try {
    const { prompt, config } = await request.json();
    
    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const supabase = createClient();
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check credits
    const { data: user, error: creditError } = await supabase
      .from('users')
      .select('num_prompts, total_tokens_used, estimated_costs')
      .eq('id', data.user.id)
      .single();

    if (creditError) {
      throw creditError;
    }

    if (user?.num_prompts === null || user.num_prompts <= 0) {
      return NextResponse.json(
        { error: 'No credits remaining' },
        { status: 403 }
      );
    }

    // Generate completion
    const content = await service.generateCompletion(prompt, config);
    
    // Estimate token usage and cost
    const promptTokens = estimateTokens(prompt);
    const completionTokens = estimateTokens(content || '');
    const totalTokens = promptTokens + completionTokens;
    
    const modelName = config?.model || 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo-128K';
    const costPerToken = TOKEN_COSTS[modelName as keyof typeof TOKEN_COSTS] || 0.0001;
    const estimatedCost = (totalTokens / 1000) * costPerToken;

    // Record usage history
    const { error: historyError } = await supabase
      .from('ai_usage_history')
      .insert({
        user_id: data.user.id,
        prompt,
        response: content || '',
        model: config.model,
        provider: config.provider,
        estimated_tokens: totalTokens,
        estimated_cost: estimatedCost
      });

    if (historyError) {
      console.error('Error recording usage history:', historyError);
    }

    // Update user's remaining prompts
    const { error: updateError } = await supabase
      .from('users')
      .update({ 
        num_prompts: user.num_prompts - 1,
        total_tokens_used: (user.total_tokens_used || 0) + totalTokens,
        estimated_costs: (user.estimated_costs || 0) + estimatedCost
      })
      .eq('id', data.user.id);

    if (updateError) {
      console.error('Error updating user credits:', updateError);
    }

    // Transform AI response to match CompletionResponse interface
    const completionResponse: CompletionResponse = {
      id: '',
      object: 'text' as const,
      created: new Date().getTime(),
      model: config.model,
      choices: [
        {
          text: content || '',
          index: 0,
          logprobs: null,
          finish_reason: null,
        },
      ], 
    };

    // Format the response as Markdown
    const markdownResponse = await formatAIResponseToMarkdown(completionResponse.choices[0].text);

    return NextResponse.json({ result: markdownResponse });
  } catch (error) {
    console.error('AI completion error:', error);
    return NextResponse.json(
      { error: 'Failed to generate completion' },
      { status: 500 }
    );
  }
}
