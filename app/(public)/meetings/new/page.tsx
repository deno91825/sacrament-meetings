import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import MeetingForm from "@/components/MeetingForm";
import { createMeeting } from "@/lib/actions";

export default async function NewMeetingPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/meetings" className="text-blue-700 hover:underline">
          ? Back to meetings
        </Link>
        <h1 className="mt-3 text-3xl font-bold">Create a Meeting</h1>
        <p className="mt-2 text-gray-600">
          Enter the details for the sacrament meeting program.
        </p>
      </div>
      <MeetingForm action={createMeeting} submitLabel="Create meeting" />
    </div>
  );
}

