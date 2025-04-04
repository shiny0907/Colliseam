
"use client";
import { Alert } from "@heroui/react";
import { useEffect, useState } from "react";

export default function RateLimitPopup() {
  const [errorMessage, setErrorMessage] = useState(null);
  const [isVisible, setIsVisible] = useState(false);

  const handleGlobalError = (message) => {
    if (typeof message === "object" && message?.message) {
      setErrorMessage(message.message);
    } 
    else if (message === "HTTP Error (400): Rate limit exceeded, Please try again later"){
      setErrorMessage(message);
    }
    setIsVisible(true);
  };

  useEffect(() => {
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const response = await originalFetch(...args);

      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = errorData.message || "An HTTP error occurred.";
        handleGlobalError(`HTTP Error (${response.status}): ${errorMessage}`);
      }
 
      return response;
    };

    const originalConsoleError = console.error;
    console.error = (...args) => {
      originalConsoleError(...args);
      handleGlobalError(args[0]);
    };

    window.onerror = (message, lineno, colno, error) => {
      handleGlobalError(error?.message || message?.toString());
    };

    return () => {
      window.fetch = originalFetch;
      console.error = originalConsoleError;
      window.onerror = null;
    };
  }, []);

  if (!errorMessage || !isVisible) return null;

  return (
    <div className="fixed text-sm bottom-4 left-[50%] -translate-x-[50%] z-50  max-w-md animate-in fade-in slide-in-from-top-4 duration-500 box-border border-[2px] border-red-600/30 bg-zinc-900/30 rounded-lg backdrop-blur-sm ">
      <Alert
        color="danger"
        radius="md"
        title="Error"
        variant="bordered"
        onClose={() => {
          setIsVisible(false);
          setErrorMessage(null);
        }}
      >
        {errorMessage}
      </Alert>
    </div>
  );
}