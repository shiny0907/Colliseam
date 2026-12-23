export default function SkeletonUser() {
    return (
        <div className="relative flex w-64 animate-pulse gap-2 p-4">
            <div className="h-11 w-11 rounded-full bg-[#222222]"></div>
            <div className="flex-1">
                <div className="mb-1 h-5 w-3/5 rounded-lg bg-[#222222] text-lg"></div>
                <div className="h-5 w-[90%] rounded-lg bg-[#222222] text-sm"></div>
            </div>
        </div>
    );
}
