"use client"
import { useState } from "react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export default function RateLimitTesterPage() {
  const [count, setCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleInsert = async () => {
    

    try {
      const supabase = createClientComponentClient();
          const {
            data: { user },
            error: userError,
          } = await supabase.auth.getUser();
      const user_id = user?.id

      const { error } = await supabase
        .from('rate_limit_test')
        .insert([{ 
          data: `Test entry ${count + 1}`,
          user_id: user_id
        }]);

      if (error) {
        throw error;
      }

      setCount(prev => prev + 1);
      setError(null);
    } catch (err: any) {
      if (err.message.includes('rate limit exceeded')) {
        setError('Rate limit exceeded! Try again later.');
      } else {
        setError('Error inserting data: ' + err.message);
      }
    }
  };

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center gap-4">
      <h1 className="text-white text-5xl font-bold">Rate Limit Tester</h1>
      <div className="flex flex-col items-center gap-4">
        <button 
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          onClick={handleInsert}
        >
          Insert Test Data ({count} times)
        </button>
        
      </div>
    </div>
  );
}