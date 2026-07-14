import React from "react";

const ProgressLoader = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen space-y-4">
      <div className="w-64 h-3 bg-gray-200 rounded-full overflow-hidden">
        <div className="h-full bg-blue-600 rounded-full animate-pulse [animation-duration:1.4s] w-1/2"></div>
      </div>
      <p className="text-sm text-gray-500 animate-pulse">Fetching questions, please wait...</p>
    </div>
  );
};

export default ProgressLoader;
