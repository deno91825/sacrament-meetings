import Link from "next/link";
import { auth } from "@/auth";
import { notFound, redirect } from "next/navigation";
import MeetingForm from "@/components/MeetingForm";
import { getMeetingById } from "@/lib/meetings-db";
import { updateMeeting } from "@/lib/actions";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditMeetingPage({ params }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const { id } = await params;
  const meetingId = Number(id);

  if (!Number.isInteger(meetingId) || meetingId <= 0) notFound();

  const meeting = await getMeetingById(meetingId);
  if (!meeting) notFound();

  const updateAction = updateMeeting.bind(null, meetingId);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href={`/meetings/${meetingId}`} className="text-blue-700 hover:underline">
          Back to meeting
        </Link>
        <h1 className="mt-3 text-3xl font-bold">Edit Meeting</h1>
        <p className="mt-2 text-gray-600">Update the meeting program details.</p>
      </div>
      <MeetingForm action={updateAction} meeting={meeting} submitLabel="Save changes" />
    </div>
  );
}

