import { NextResponse } from 'next/server';
import { UnifiedAIService } from '@/lib/services/unified-ai';
import { createClient } from '@/utils/supabase/server';
import { formatAIResponseToMarkdown } from '@/lib/services/mdx-ai';
import { CompletionResponse } from '@/lib/services/providers/base';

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

    // Generate completion with markdown formatting instructions
    const aiService = new UnifiedAIService();
    const completion = await aiService.generateCompletion(prompt, {
      ...config,
      systemPrompt: `You are a helpful AI assistant for the Nexus platform. Format your responses using Markdown for better readability:

Formatting Guidelines:
- Use **bold** for emphasis and important terms
- Use bullet points for lists
- Use \`inline code\` for short code snippets or technical terms
- Use code blocks with language specification for longer code:
  \`\`\`language
  your code here
  \`\`\`
- Use > for important notes or quotes
- Use ### for section headers
- Use tables for structured data
- Use proper spacing between paragraphs
- Use --- for horizontal rules to separate sections

Current Context:
${config.context ? JSON.stringify(config.context, null, 2) : 'No specific context provided'}

Keep responses clear, well-structured, and relevant to the Nexus platform context.`
    });

    // Transform AI response to match CompletionResponse interface
    const completionResponse: CompletionResponse = {
      id: '',
      object: 'text' as const,
      created: new Date().getTime(),
      model: config.model,
      choices: [
        { // @ts-expect-error
          text: completion || '',
          index: 0,
          logprobs: null,
          finish_reason: null,
        },
      ], 
    };

    // console.log("Completion Response:", completionResponse.choices[0].text);

    // Format the response as Markdown
    const markdownResponse = await formatAIResponseToMarkdown(completionResponse);

    // Estimate tokens and cost
    const promptTokens = estimateTokens(prompt);
    const completionTokens = estimateTokens(completionResponse.choices[0].text);
    const totalTokens = promptTokens + completionTokens;
    const costPerToken = TOKEN_COSTS[config.model as keyof typeof TOKEN_COSTS] || 0.0007;
    const estimatedCost = (totalTokens / 1000) * costPerToken;

    // Record usage history
    const { error: historyError } = await supabase
      .from('ai_usage_history')
      .insert({
        user_id: data.user.id,
        prompt,
        response: completionResponse.choices[0].text,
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
        // total_tokens_used: (user.total_tokens_used || 0) + totalTokens,
        // estimated_costs: (user.estimated_costs || 0) + estimatedCost
      })
      .eq('id', data.user.id);

    if (updateError) {
      console.error('Error updating user credits:', updateError);
    }

    return NextResponse.json({ result: markdownResponse });
  } catch (error) {
    console.error('AI completion error:', error);
    return NextResponse.json(
      { error: 'Failed to generate completion' },
      { status: 500 }
    );
  }
}
