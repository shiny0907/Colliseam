'use client'

// pages/index.js
import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';

// Initialize Supabase client
const supabase = createClient();

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState('signin'); // 'signin' or 'signup'
  const messagesRef = useRef(null); // Added to reference the messages container for scrolling

  useEffect(() => {
    fetchMessages();

    const channel = supabase
      .channel('public:groupchattest')
      .on('postgres_changes', 
          { event: 'INSERT', schema: 'public', table: 'groupchattest' }, 
          payload => {
            setMessages(current => [...current, payload.new]);
            // Scroll to the bottom of the messages container after a new message is received
            if (messagesRef.current) {
              messagesRef.current.scrollTop += 1000; // Assuming a height of 1000px for the container
            }
          })
      .subscribe();

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
    });

    // Set up interval to fetch messages every 1 second
    const intervalId = setInterval(fetchMessages, 1000);

    return () => {
      supabase.removeChannel(channel);
      if (authListener && authListener.subscription) {
        authListener.subscription.unsubscribe();
      }
      // Clear the interval when the component unmounts
      clearInterval(intervalId);
    };
  }, []);

  async function fetchMessages() {
    const { data, error } = await supabase
      .from('groupchattest')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching messages:', error);
    } else {
      // Update messages only if there are new ones
      setMessages(currentMessages => {
        if (data.length !== currentMessages.length) {
          return data;
        }
        return currentMessages;
      });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    const { data, error } = await supabase
      .from('groupchattest')
      .insert({ content: newMessage, user_id: user.id });

    if (error) console.error('Error inserting message:', error);
    else {
      setNewMessage('');
      // Scroll to the bottom of the messages container after sending a message
      if (messagesRef.current) {
        messagesRef.current.scrollTop += 1000; // Assuming a height of 1000px for the container
      }
    }
  }

  async function handleAuth(e) {
    e.preventDefault();
    if (authMode === 'signin') {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) console.error('Error signing in:', error);
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) console.error('Error signing up:', error);
      else alert('Check your email for the confirmation link!');
    }
    setEmail('');
    setPassword('');
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    if (error) console.error('Error logging out:', error);
  }

  const AuthForm = () => (
    <form onSubmit={handleAuth} className="space-y-4">
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full p-2 border rounded"
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full p-2 border rounded"
        required
      />
      <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded">
        {authMode === 'signin' ? 'Sign In' : 'Sign Up'}
      </button>
      <button 
        type="button" 
        onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
        className="w-full bg-gray-200 text-gray-800 p-2 rounded"
      >
        {authMode === 'signin' ? 'Need an account? Sign Up' : 'Already have an account? Sign In'}
      </button>
    </form>
  );

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-3xl font-bold mb-4 text-white">Real-time Group Chat</h1>
      {user ? (
        <>
          <div className="flex justify-between items-center mb-4">
            <span className="text-white">Logged in as: {user.email}</span>
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-2 rounded"
            >
              Logout
            </button>
          </div>
          <div className="bg-gray-100 p-4 h-96 overflow-y-auto mb-4 rounded" ref={messagesRef}>
            {messages.map((message) => (
              <div key={message.id} className="mb-2">
                <span className="font-bold">{message.user_id === user.id ? 'You' : message.user_id}: </span>
                {message.content}
              </div>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="flex">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="flex-grow border rounded-l px-4 py-2"
              placeholder="Type a message..."
            />
            <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 rounded-r"
            >
              Send
            </button>
          </form>
        </>
      ) : (
        <AuthForm />
      )}
    </div>
  );
}