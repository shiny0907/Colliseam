import { BlueLoadingSpinner } from "../components/Loading";
export default function HomeDashboardSkeleton({}) {
  return (
    <div className="h-full w-full">
      <div>
        <BlueLoadingSpinner />
      </div>
    </div>
  );
}
