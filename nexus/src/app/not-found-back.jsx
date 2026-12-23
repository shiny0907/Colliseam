"use client";
import { ArrowLeft } from "lucide-react";

// Go back to the last page, or home when this tab opened straight onto the 404
export default function BackButton() {
  return (
    <button type="button" onClick={() => (history.length > 1 ? history.back() : (location.href = "/home"))} className="ds-btn ds-btn-ghost">
      <ArrowLeft size={16} /> Go back
    </button>
  );
}
