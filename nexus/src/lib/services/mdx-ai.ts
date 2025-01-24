import { formatToMDX } from '../mdx/formatter';

/**
 * Formats an AI response into markdown format that can be rendered by MDX components
 * @param response The raw response from the AI
 * @returns Formatted markdown string
 */
export async function formatAIResponseToMarkdown(response: string): Promise<string> {
  // Format the response using the MDX formatter
  const formattedResponse = await formatToMDX(response, {
    codeHighlight: true,  // Enable syntax highlighting for code blocks
    mathSupport: true,    // Enable math formula support
    gfmSupport: true,     // Enable GitHub Flavored Markdown support
  });

  return formattedResponse;
}
