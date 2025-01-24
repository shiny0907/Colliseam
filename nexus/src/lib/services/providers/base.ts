export interface CompletionResponse {
    content: string;
    usage?: {
        prompt_tokens?: number;
        completion_tokens?: number;
        total_tokens?: number;
    };
    cost?: number;
}

export interface BaseAIProvider {
    complete(prompt: string): Promise<CompletionResponse>;
    estimateTokens?(text: string): number;
}
