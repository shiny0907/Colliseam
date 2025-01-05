"use client";
export default function ProjectRequests() {
  return (
    <div className="flex w-full animate-pulse flex-col space-y-4 p-5">
      <div className="mr-auto flex w-full flex-col items-center space-x-4 p-5 hover:bg-white/25">
        <div className="flex w-full justify-between">
          <div className="flex items-center space-x-2">
            <div className="size-10 rounded-full bg-blackLighter" /> {/* Placeholder for avatar */}
            <div className="flex flex-col items-center justify-start space-y-1">
              <div className="mr-auto flex items-center space-x-2">
                <div className="h-5 w-16 rounded-full bg-blackLighter" /> {/* Placeholder for username */}
                <div className="h-5 w-16 rounded-full bg-blackLighter" /> {/* Placeholder for time ago */}
              </div>
              <div className="shimmer mr-auto h-4 w-36 rounded-full bg-blackLighter" /> {/* Placeholder for text */}
              <div className="shimmer h-4 w-44 rounded-full bg-blackLighter" /> {/* Placeholder for text */}
            </div>
          </div>
          <div className="flex space-x-2">
            <div className="h-10 w-20 rounded-full bg-blackLighter px-3 py-2 text-white" /> {/* Placeholder for button */}
            <div className="h-10 w-20 rounded-full bg-primary px-3 py-2 text-white" /> {/* Placeholder for button */}
          </div>
        </div>

        <div className="mr-auto flex w-full space-x-4">
          <div className="w-1/2 rounded-full bg-blackLighter" />
          <div className="w-1/2 rounded-full bg-blackLighter" />
        </div>
      </div>
    </div>
  );
}
