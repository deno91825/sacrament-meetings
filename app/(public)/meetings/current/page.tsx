import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getMeetings } from "@/lib/meetings-db";

export default async function CurrentMeetingPage() {
  await connection();

  const meetings = await getMeetings("", 1);
  const today = new Date().toISOString().split("T")[0];
  const currentMeeting = meetings.find((meeting) => meeting.date >= today);

  if (!currentMeeting) {
    redirect("/meetings");
  }

  redirect(`/meetings/${currentMeeting.id}`);
}
