import { NextResponse } from 'next/server';
import { UnifiedAIService } from '@/lib/services/unified-ai';
import { createClient } from '@/utils/supabase/server';

// Rough token cost estimation
const TOKEN_COSTS = {
  'gpt-4-turbo-preview': 0.01,
  'gpt-4': 0.03,
  'gpt-3.5-turbo': 0.0015,
  'gpt-3.5-turbo-16k': 0.003,
  'mixtral-8x7b-32768': 0.0007,
  'llama2-70b-4096': 0.0007,
  'gemma-7b-it': 0.0001,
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
      .select('num_prompts')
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
    const completion = await UnifiedAIService.generateCompletion(prompt, {
      ...config,
      systemPrompt: `You are a helpful AI assistant. Format your responses using Markdown for better readability:
- Use **bold** for emphasis
- Use bullet points for lists
- Use \`code\` for technical terms
- Use > for quotes
- Use ### for section headers
- Use tables when presenting structured data
- Use proper spacing between paragraphs

Keep your responses clear and well-structured.`
    });

    // Estimate tokens and cost
    const promptTokens = estimateTokens(prompt);
    const completionTokens = estimateTokens(completion || '');
    const totalTokens = promptTokens + completionTokens;
    
    const costPerToken = TOKEN_COSTS[config.model as keyof typeof TOKEN_COSTS] || 0.0007;
    const estimatedCost = (totalTokens / 1000) * costPerToken;

    // Record usage history
    const { error: historyError } = await supabase
      .from('ai_usage_history')
      .insert({
        user_id: data.user.id,
        prompt,
        response: completion,
        model: config.model,
        provider: config.provider,
        tokens_used: totalTokens,
        cost: estimatedCost,
      });

    if (historyError) {
      console.error('Error recording history:', historyError);
    }

    // Update credits
    const { error: updateError } = await supabase
      .from('users')
      .update({ num_prompts: user.num_prompts - 1 })
      .eq('id', data.user.id);

    if (updateError) {
      console.error('Error updating credits:', updateError);
    }
    
    return NextResponse.json({ 
      result: completion,
      creditsRemaining: user.num_prompts - 1,
      usage: {
        tokens: totalTokens,
        cost: estimatedCost
      }
    });
  } catch (error) {
    console.error('AI API error:', error);
    return NextResponse.json(
      { error: 'Failed to process AI request' },
      { status: 500 }
    );
  }
}
