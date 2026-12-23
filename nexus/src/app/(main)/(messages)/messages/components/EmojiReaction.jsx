"use client"
import dynamic from "next/dynamic";
// The picker and its emoji list (a few hundred KB) load the first time someone opens it, not with every chat
const Picker = dynamic(() => import("@emoji-mart/react"), { ssr: false });
const data = async () => (await import("@emoji-mart/data")).default;

import { useState, useRef, useEffect } from "react"
import { createClient } from "@/utils/supabase/client"
import { useUser } from "@/lib/store/zustand/user"
import { useMessage } from "@/lib/store/zustand/messages"
import { EmojiIcon } from "@/app/(main)/(messages)/messages/components/MessagesIcons"
import { motion, AnimatePresence } from "framer-motion";

export default function EmojiReaction({ message_id }) {
  const [showPicker, setShowPicker] = useState(false)
  const pickerRef = useRef(null)
  const buttonRef = useRef(null)
  const user = useUser.getState().user
  const supabase = createClient()
  const { messages, updateMessageReactions } = useMessage((state) => state)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setShowPicker(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleReaction = async (emoji) => {
    if (!user) return

    const message = messages.find((m) => m.id === message_id)
    if (!message) return

    const currentAttachments = message.attachments || {}
    const currentReactions = currentAttachments.reactions || []

    const existingReactionIndex = currentReactions.findIndex((r) => r.user_id === user.id && r.emoji === emoji)

    let updatedReactions
    if (existingReactionIndex >= 0) {
      updatedReactions = currentReactions.filter((_, index) => index !== existingReactionIndex)
    } else {
      updatedReactions = [...currentReactions, { user_id: user.id, emoji, created_at: new Date().toISOString() }]
    }

    updateMessageReactions(message_id, updatedReactions)

    setShowPicker(false)

    try {
      await supabase.rpc("toggle_reaction", {
        message_id_input: message_id,
        user_id_input: user.id,
        emoji_input: emoji,
      })
    } catch (error) {
      console.error("Error toggling reaction:", error)
      updateMessageReactions(message_id, currentReactions)
    }
  }

  const variants = {
    hidden: { opacity: 0, y: 20 }, 
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
  };

  return (
    <div className="relative emoji-trigger z-50">
      <button
        ref={buttonRef}
        type="button"
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setShowPicker((prev) => !prev)
        }}
        className="rounded-full p-1"
      >
        <EmojiIcon className="h-4 w-4 text-white opacity-75 hover:opacity-100" />
      </button>

      <AnimatePresence>
      {showPicker && (
        <motion.div
        className="absolute bottom-0 right-8"
        initial="hidden"
        animate="visible"
        exit="exit"
        variants={variants}
        transition={{ duration: 0.1, ease: "easeInOut" }}
        >
        <div
          ref={pickerRef}
          className="w-fit fixed bottom-10 -translate-x-1/2 z-[9999] overflow-hidden rounded-xl"
          style={{
            height: "200px",
            zIndex: 9999,
          }}
        >
          <Picker
            className="z-[9999]"
            data={data}
            onEmojiSelect={(emoji) => handleReaction(emoji.native)}
            theme="dark"
            previewPosition="none"
            emojiButtonSize={30}
            emojiSize={28}
            perLine={10}
            maxFrequentRows={1}
            navPosition="bottom"
            showPreview={false}
            icons="solid"
            autoFocus={true}
          />
        </div>
        </motion.div>
        )}
      </AnimatePresence>
      <style jsx global>{`
        em-emoji-picker {
          --z-index: 100;
          position: relative;
          --background-rgb: 34, 34, 34;
          --font-size: 12px;
          --rgb-accent: 34, 34, 34;
          --rgb-background: 34, 34, 34;
          --rgb-color: 255, 255, 255;
          --rgb-input: 34, 34, 34; 
        }
        .emoji-mart {
          z-index: 9999 !important;
          position: relative;
        }

        .emoji-mart * {
          z-index: 9999;
        }
      `}</style>
    </div>
  )
}
