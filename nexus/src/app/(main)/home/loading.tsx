import { BlueLoadingSpinner } from "@/app/ui/components/Loading";

export default function Loading() {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center space-y-1">
      <BlueLoadingSpinner />
      <p className="text-base text-white">Loading...</p>
    </div>
  );
}
