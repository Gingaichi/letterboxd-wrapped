"use client";

import { useRouter } from "next/navigation";

export default function ResultsNavigation() {
  const router = useRouter();

  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-8 sm:mt-12">
      <button
        onClick={() => router.push("/")}
        className="flex-1 px-4 sm:px-6 py-2 sm:py-3 rounded-md font-semibold text-sm sm:text-base border border-gray-700 text-gray-300 hover:border-white hover:text-white transition"
      >
        Back to Home
      </button>
      <button
        onClick={() => router.push("/upload")}
        className="flex-1 px-4 sm:px-6 py-2 sm:py-3 rounded-md font-semibold text-sm sm:text-base bg-white text-black hover:bg-gray-200 transition"
      >
        Upload Again
      </button>
    </div>
  );
}
