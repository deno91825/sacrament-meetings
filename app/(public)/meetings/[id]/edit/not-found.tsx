import Link from "next/link";

export default function MeetingNotFound() {
  return (
    <div className="mx-auto max-w-2xl space-y-4 py-16 text-center">
      <h2 className="text-3xl font-bold">Meeting not found</h2>
      <p className="text-gray-600">
        The meeting you are trying to edit does not exist.
      </p>
      <Link href="/meetings" className="inline-block rounded-lg bg-blue-800 px-5 py-3 font-semibold text-white">
        Return to meetings
      </Link>
    </div>
  );
}
