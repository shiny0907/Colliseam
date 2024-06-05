"use client";

import { createContext, useContext, useState } from "react";

const VisibilityContext = createContext();

export function VisibilityProvider({ children }) {
  const [visibleModal, setVisibleModal] = useState("");

  const changeVisibility = (modal) => {
    setVisibleModal(modal);
  };

  return <VisibilityContext.Provider value={{ visibleModal, changeVisibility }}>{children}</VisibilityContext.Provider>;
}

export function useVisibility() {
  return useContext(VisibilityContext);
}
