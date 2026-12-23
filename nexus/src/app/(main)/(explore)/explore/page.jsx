"use client";
// The old Explore search moved to /search. Old links (?search=, ?t=a_b, ?tag=) still land in the right place.
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { searchHref } from "@/lib/search";

function Forward() {
  const params = useSearchParams();
  const router = useRouter();
  useEffect(() => {
    const tags = [...(params.get("t") || "").split("_"), params.get("tag") || "", params.get("topic") || ""].map((s) => s.trim()).filter(Boolean);
    router.replace(searchHref(params.get("search") || params.get("q") || "", tags));
  }, [params, router]);
  return null;
}

export default function OldExplore() {
  return (
    <Suspense fallback={null}>
      <Forward />
    </Suspense>
  );
}
