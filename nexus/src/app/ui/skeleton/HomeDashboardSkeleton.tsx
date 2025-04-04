import { BlueLoadingSpinner } from "../components/Loading";
export default function HomeDashboardSkeleton({}) {
  return (
    <div className="flex h-full w-full items-center justify-center">
      {/* <div> */}
      <BlueLoadingSpinner />
      {/* </div> */}
    </div>
  );
}
