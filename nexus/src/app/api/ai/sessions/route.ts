import { createClient } from "@/utils/supabase/server";
import { NextResponse } from 'next/server';
import { AIChatService } from '@/lib/services/ai-chat';

export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const {
      data,
    } = await supabase.auth.getUser();

    if (!data.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const json = await request.json();
    const { title } = json;

    const chatService = new AIChatService();
    const { session: chatSession, error } = await chatService.createSession(title);

    if (error) {
      console.error('Error creating session:', error);
      return new NextResponse(JSON.stringify({ error: error.message }), {
        status: 500,
      });
    }

    return new NextResponse(JSON.stringify(chatSession));
  } catch (error) {
    console.error('Error in sessions route:', error);
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = createClient();
    const {
      data,
    } = await supabase.auth.getUser();

    if (!data.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return new NextResponse(JSON.stringify({ error: 'Session ID required' }), {
        status: 400,
      });
    }

    const chatService = new AIChatService();
    const { error } = await chatService.deleteSession(sessionId);

    if (error) {
      console.error('Error deleting session:', error);
      return new NextResponse(JSON.stringify({ error: error.message }), {
        status: 500,
      });
    }

    return new NextResponse(JSON.stringify({ success: true }));
  } catch (error) {
    console.error('Error in sessions route:', error);
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
