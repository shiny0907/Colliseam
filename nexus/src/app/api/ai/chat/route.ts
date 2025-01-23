import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import { AIChatService } from '@/lib/services/ai-chat';

export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const json = await request.json();
    const { sessionId, message, files } = json;

    const chatService = new AIChatService();
    const { response, error } = await chatService.sendMessage(sessionId, {
      role: 'user',
      content: message,
      files,
    });

    if (error) {
      console.error('Error in chat route:', error);
      return new NextResponse(JSON.stringify({ error: error.message }), {
        status: 500,
      });
    }

    return new NextResponse(JSON.stringify(response));
  } catch (error) {
    console.error('Error in chat route:', error);
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}

export async function GET(request: Request) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');

    const chatService = new AIChatService();

    if (sessionId) {
      const { messages, error } = await chatService.getSessionHistory(sessionId);
      if (error) throw error;
      return new NextResponse(JSON.stringify({ messages }));
    } else {
      const { sessions, error } = await chatService.listSessions();
      if (error) throw error;
      return new NextResponse(JSON.stringify({ sessions }));
    }
  } catch (error) {
    console.error('Error in chat route:', error);
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
