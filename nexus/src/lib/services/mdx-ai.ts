import { CompletionConfig, CompletionResponse } from './providers/base';

export interface MarkdownCompletionResponse extends CompletionResponse {
  markdown: string;
}

export async function formatAIResponseToMarkdown(response: CompletionResponse): Promise<MarkdownCompletionResponse> {
  // We'll keep the markdown as is, since React Markdown will handle the rendering
  return {
    ...response,
    markdown: response.choices[0].text,
  };
}
