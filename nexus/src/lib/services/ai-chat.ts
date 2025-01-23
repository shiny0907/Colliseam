import { createClient } from '@/utils/supabase/server';
import { UnifiedAIService, AIResponse } from './unified-ai';
import { createStorageService } from './storage';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  files?: File[];
}

export interface ChatHistoryItem {
  input: {
    message: string;
  };
  output?: {
    message: string;
  };
}

export interface AIChatSession {
  id: string;
  title: string;
  created_at: string;
  last_accessed: string;
}

// Type for the database response
type AIInteractionRow = {
  input: { message: string } | null;
  output: { message: string } | null;
  created_at: string | null;
};

export class AIChatService {
  private supabase = createClient();
  private storageService = createStorageService('supabase');
  private aiService = new UnifiedAIService();

  async createSession(title?: string): Promise<{ session: AIChatSession | null; error: any }> {
    const { data: userData, error: userError } = await this.supabase.auth.getUser();
    if (userError) {
      return { session: null, error: userError };
    }

    const { data, error } = await this.supabase
      .from('ai_sessions')
      .insert([
        {
          title: title || 'New Chat',
          user_id: userData.user.id,
          configuration: {
            model: 'gpt-4-turbo-preview',
            temperature: 0.7,
          },
        },
      ])
      .select()
      .single();

    return {
      session: data as AIChatSession,
      error,
    };
  }

  async sendMessage(
    sessionId: string,
    message: ChatMessage
  ): Promise<{ response: ChatMessage | null; error: any }> {
    const uploadedFiles: string[] = [];
    
    try {
      // Validate session exists
      const { data: session } = await this.supabase
        .from('ai_sessions')
        .select('id')
        .eq('id', sessionId)
        .single();
        
      if (!session) {
        throw new Error('Session not found');
      }

      // Handle file uploads if present
      if (message.files?.length) {
        for (const file of message.files) {
          const path = `${sessionId}/${Date.now()}-${file.name}`;
          const { path: storedPath, error } = await this.storageService.uploadFile(
            file,
            path
          );
          if (error) throw error;
          uploadedFiles.push(storedPath);
        }
      }

      // Create interaction record
      const { data: interaction, error: interactionError } = await this.supabase
        .from('ai_interactions')
        .insert([
          {
            session_id: sessionId,
            type: 'chat',
            input: {
              message: message.content,
              files: uploadedFiles,
            },
            status: 'pending',
          },
        ])
        .select()
        .single();

      if (interactionError) throw interactionError;

      // Get chat history
      const { data: history } = await this.supabase
        .from('ai_interactions')
        .select('input, output, created_at')
        .eq('session_id', sessionId)
        .eq('status', 'completed')
        .order('created_at', { ascending: true })
        .limit(10);

      // Format messages for AI properly preserving roles
      const formattedMessages = history
        ? (history as AIInteractionRow[]).flatMap((h): ChatMessage[] => {
            if (!h.input?.message) return [];
            
            const messages: ChatMessage[] = [{
              role: 'user',
              content: h.input.message
            }];
            
            if (h.output?.message) {
              messages.push({
                role: 'assistant',
                content: h.output.message
              });
            }

            return messages;
          })
        : [];
      
      formattedMessages.push(message);

      // Format messages into a single string
      const formattedPrompt = formattedMessages
        .map(msg => `${msg.role}: ${msg.content}`)
        .join('\n');

      // Get AI response
      const aiResponse = await this.aiService.generateCompletion(
        formattedPrompt,
        {
          provider: 'groq',
          temperature: 0.7,
          maxTokens: 1000,
        }
      );

      if (!aiResponse) {
        throw new Error('Failed to get AI response');
      }

      const response: AIResponse = {
        content: typeof aiResponse === 'string' ? aiResponse : aiResponse.content,
        model: typeof aiResponse === 'string' ? 'unknown' : aiResponse.model,
        usage: typeof aiResponse === 'string' ? undefined : aiResponse.usage
      };

      // Update interaction with response
      const { error: updateError } = await this.supabase
        .from('ai_interactions')
        .update({
          output: { message: response.content },
          tokens_used: response.usage?.totalTokens ?? null,
          model_used: response.model ?? null,
          status: 'completed',
        })
        .eq('id', interaction.id);

      if (updateError) throw updateError;

      console.log('AI response:', response);

      // Update session last_accessed
      await this.supabase
        .from('ai_sessions')
        .update({ last_accessed: new Date().toISOString() })
        .eq('id', sessionId);

      return {
        response: {
          role: 'assistant',
          content: response.content,
        },
        error: null,
      };
    } catch (error) {
      console.error('Error in sendMessage:', error);
      
      // Cleanup uploaded files on error
      if (uploadedFiles.length > 0) {
        await Promise.all(
          uploadedFiles.map(path => this.storageService.deleteFile(path))
        );
      }
      
      return { response: null, error };
    }
  }

  async listSessions(): Promise<{ sessions: AIChatSession[]; error: any }> {
    const { data, error } = await this.supabase
      .from('ai_sessions')
      .select('*')
      .order('last_accessed', { ascending: false });

    return {
      sessions: data as AIChatSession[],
      error,
    };
  }

  async getSessionHistory(
    sessionId: string
  ): Promise<{ messages: ChatMessage[]; error: any }> {
    const { data, error } = await this.supabase
      .from('ai_interactions')
      .select('input, output, created_at')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (error) return { messages: [], error };

    const messages = data.flatMap((interaction) => {
      if (!interaction.input || typeof interaction.input !== 'object' || !('message' in interaction.input)) {
        return [];
      }

      const result = [
        {
          role: 'user',
          content: interaction.input.message as string,
          timestamp: interaction.created_at,
        }
      ];

      if (interaction.output) {
        result.push({
          role: 'assistant',
          content: typeof interaction.output === 'object' && 'message' in interaction.output 
            ? interaction.output.message as string 
            : interaction.output as string,
          timestamp: interaction.created_at,
        });
      }

      return result;
    });

    return {
      messages: messages.filter(Boolean) as ChatMessage[],
      error: null,
    };
  }

  async deleteSession(sessionId: string): Promise<{ error: any }> {
    const { error } = await this.supabase
      .from('ai_sessions')
      .delete()
      .eq('id', sessionId);

    return { error };
  }
}
