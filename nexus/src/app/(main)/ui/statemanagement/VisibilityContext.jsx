"use client";

import { createContext, useContext, useState } from "react";

const VisibilityContext = createContext();

export function VisibilityProvider({ children }) {
  const [visibleModal, setVisibleModal] = useState("");

  const toggleVisibility = (visibility) => {
    setVisibleModal(visibility);
  };

  return <VisibilityContext.Provider value={{ visibleModal, toggleVisibility }}>{children}</VisibilityContext.Provider>;
}

export function useVisibility() {
  return useContext(VisibilityContext);
}
