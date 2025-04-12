"use client";

import { useState, useEffect } from "react";
import { FaGithub } from "react-icons/fa";
import { motion } from "framer-motion";
import Link from "next/link";
import { useUser } from "@/lib/store/zustand/user";
import { checkUserAuthGithubApp } from "@/lib/auth";

interface GithubAppAuthorizationProps {
  children: React.ReactNode;
}

export default function GithubAppAuthorization({ children }: GithubAppAuthorizationProps) {
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [showButton, setShowButton] = useState(false);
  const { user } = useUser();

  useEffect(() => {
    const checkAuthorization = async () => {
      if (!user?.id) return;
      
      try {
        const isAuth = await checkUserAuthGithubApp({ user_id: user.id });
        setIsAuthorized(isAuth);
      } catch (error) {
        console.error("Error checking GitHub authorization:", error);
        setIsAuthorized(false);
      }
    };

    checkAuthorization();
  }, [user?.id]);

  useEffect(() => {
    if (isAuthorized === false) {
      const timer = setTimeout(() => {
        setShowButton(true);
      }, 1000); // Delay before button appears

      return () => clearTimeout(timer);
    }
  }, [isAuthorized]);

  // Show loading state while checking authorization
  if (isAuthorized === null) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-black text-white">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary"></div>
          <p className="text-white/50">Checking GitHub authorization...</p>
        </div>
      </div>
    );
  }

  // If authorized, show the children
  if (isAuthorized) {
    return <>{children}</>;
  }

  // If not authorized, show the authorization screen
  return (
    <div className="flex h-screen w-full items-center justify-center bg-black text-white">
      {!showButton ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 1 }}
          className="flex flex-col items-center space-y-6 text-center"
        >
          <h1 className="text-3xl font-bold">GitHub Authorization Required</h1>
          <p className="max-w-md text-white/70">
            To access repository features, you need to authorize the Colliseam GitHub App.
          </p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="flex flex-col items-center space-y-6 text-center"
        >
          <h1 className="text-3xl font-bold">GitHub Authorization Required</h1>
          <p className="max-w-md text-white/70">
            To access repository features, you need to authorize the Colliseam GitHub App.
          </p>
          <Link
            href={process.env.NEXT_PUBLIC_GITHUB_APP_URL!}
            className="flex items-center justify-center gap-3 rounded-full bg-primary px-6 py-3 font-medium text-white transition-all hover:bg-primaryHover"
          >
            <FaGithub className="size-5" /> Authorize GitHub App
          </Link>
        </motion.div>
      )}
    </div>
  );
}
