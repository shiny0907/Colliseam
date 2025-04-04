import { create } from "zustand";
import { Json } from "../../types/supabase";
import { persist } from "zustand/middleware";

export type UserGithub = {
  githubUsername: string | undefined;
  githubInstallationId: string | undefined;
};

export interface GithubState {
  githubUsername: string | undefined;
  githubInstallationId: string | undefined;
  setGithubUsername: (githubUsername: string) => void;
  setGithubInstallationId: (githubInstallationId: string) => void;
  clearGithub: () => void;
}

export const useGithub = create<GithubState>()(
  persist(
    (set) => ({
      githubUsername: "",
      githubInstallationId: "",
      setGithubUsername: (githubUsername: string) => set({ githubUsername: githubUsername }),
      setGithubInstallationId: (githubInstallationId: string) => set({ githubInstallationId: githubInstallationId }),
      clearGithub: () => set({ githubUsername: undefined, githubInstallationId: undefined }),
    }),
    {
      name: "github",
      partialize: (state) => ({
        githubUsername: state.githubUsername,
        githubInstallationId: state.githubInstallationId,
      }),
    },
  ),
);
