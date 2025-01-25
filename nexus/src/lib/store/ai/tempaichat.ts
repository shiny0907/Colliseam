import { create } from "zustand";

export type TemporaryAIRole = "user" | "assistant";

export type TemporaryAIContentType = {
    role: TemporaryAIRole;
    content: string;
    files?: File[];
    timestamp: number;
};

interface TemporaryAIChat {
    content: string;
    files: File[] | undefined;
    messages: TemporaryAIContentType[];
    isLoading: boolean;
    onSend: (content: string, files?: File[]) => void;
    addMessage: (role: TemporaryAIRole, content: string, files?: File[]) => void;
    setIsLoading: (loading: boolean) => void;
    clearHistory: () => void;
}

export const useTemporaryAIChat = create<TemporaryAIChat>()((set) => ({
    content: '',
    files: undefined,
    messages: [{
        role: "assistant",
        content: "Hello, how can I help you today?",
        files: undefined,
        timestamp: Date.now()
    }],
    isLoading: false,
    onSend: (content, files) => {
        set({ content, files });
    },
    addMessage: (role, content, files) => {
        set((state) => ({
            messages: [...state.messages, {
                role,
                content,
                files,
                timestamp: Date.now()
            }]
        }));
    },
    setIsLoading: (loading) => set({ isLoading: loading }),
    clearHistory: () => set({
        messages: [{
            role: "assistant",
            content: "Hello, how can I help you today?",
            files: undefined,
            timestamp: Date.now()
        }]
    })
}));