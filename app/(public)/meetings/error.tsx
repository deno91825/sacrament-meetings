"use client";

import Link from "next/link";

export default function MeetingsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl space-y-4 py-16 text-center">
      <h2 className="text-3xl font-bold">Something went wrong</h2>
      <p className="text-gray-600">
        We could not load the meeting information. Please try again.
      </p>
      <div className="flex justify-center gap-4">
        <button
          onClick={() => reset()}
          className="rounded-lg bg-blue-800 px-5 py-3 font-semibold text-white"
        >
          Try again
        </button>
        <Link
          href="/meetings"
          className="rounded-lg border px-5 py-3 font-semibold"
        >
          Meetings
        </Link>
      </div>
    </div>
  );
}
