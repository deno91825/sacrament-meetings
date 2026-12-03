import Link from "next/link";
import { getAllMeetings } from "@/lib/meetings-db";
import { deleteMeeting } from "@/lib/actions";
import SignOutButton from "@/components/SignOutButton";

export default async function AdminPage() {
  const meetings = await getAllMeetings();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Meeting Administration</h1>
          <p className="mt-2 text-gray-600">
            Create, edit, and manage sacrament meeting programs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/meetings/new"
            className="rounded-lg bg-blue-800 px-5 py-3 font-semibold text-white hover:bg-blue-900"
          >
            Create meeting
          </Link>
          <SignOutButton />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white">
        {meetings.length > 0 ? (
          <table className="w-full text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Type</th>
                <th className="p-4">Presiding</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {meetings.map((meeting) => (
                <tr key={meeting.id} className="border-t">
                  <td className="p-4">{meeting.date}</td>
                  <td className="p-4 capitalize">{meeting.type}</td>
                  <td className="p-4">{meeting.presiding}</td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-3">
                      <Link
                        href={`/meetings/${meeting.id}`}
                        className="text-blue-700 hover:underline"
                      >
                        View
                      </Link>
                      <Link
                        href={`/meetings/${meeting.id}/edit`}
                        className="text-blue-700 hover:underline"
                      >
                        Edit
                      </Link>
                      <form action={deleteMeeting}>
                        <input type="hidden" name="id" value={meeting.id} />
                        <button
                          type="submit"
                          className="text-red-700 hover:underline"
                        >
                          Delete
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="p-6 text-gray-600">
            No meetings have been created yet.
          </p>
        )}
      </div>
    </div>
  );
}
