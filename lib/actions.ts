"use server";

import { z } from "zod";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  createMeeting as insertMeeting,
  updateMeeting as saveMeeting,
  deleteMeeting as removeMeeting,
  type MeetingInput,
} from "@/lib/meetings-db";

const meetingSchema = z.object({
  date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date.")
    .refine((value) => {
      const date = new Date(`${value}T00:00:00Z`);
      return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
    }, "Enter a real calendar date."),
  type: z.enum(["testimony", "regular", "stake", "general"]),
  presiding: z.string().trim().min(1, "Presiding is required."),
  conducting: z.string().trim().min(1, "Conducting is required."),
  announcements: z.string().optional(),
  openingHymn: z.string().trim().min(1, "Opening hymn is required."),
  openingPrayer: z.string().trim().min(1, "Opening prayer is required."),
  wardBusiness: z.string().optional(),
  stakeBusiness: z.boolean(),
  sacramentHymn: z.string().trim().min(1, "Sacrament hymn is required."),
  speakers: z.string().optional(),
  musicalNumbers: z.string().optional(),
  closingHymn: z.string().trim().min(1, "Closing hymn is required."),
  closingPrayer: z.string().trim().min(1, "Closing prayer is required."),
});

function parseList(value: string | undefined): string[] {
  return value
    ? value.split("\n").map((item) => item.trim()).filter(Boolean)
    : [];
}

function parseSpeakers(value: string | undefined) {
  return value
    ? value.split("\n").map((line) => line.trim()).filter(Boolean).map((line) => {
        const [name, ...topic] = line.split("|").map((part) => part.trim());
        return {
          name,
          ...(topic.length ? { topic: topic.join(" | ") } : {}),
        };
      })
    : [];
}

function parseMusicalNumbers(value: string | undefined) {
  return value
    ? value.split("\n").map((line) => line.trim()).filter(Boolean).map((line) => {
        const [title, ...performer] = line.split("|").map((part) => part.trim());
        return { title, performer: performer.join(" | ") };
      })
    : [];
}

function readMeeting(formData: FormData) {
  const raw = {
    date: String(formData.get("date") ?? ""),
    type: String(formData.get("type") ?? ""),
    presiding: String(formData.get("presiding") ?? ""),
    conducting: String(formData.get("conducting") ?? ""),
    announcements: String(formData.get("announcements") ?? ""),
    openingHymn: String(formData.get("openingHymn") ?? ""),
    openingPrayer: String(formData.get("openingPrayer") ?? ""),
    wardBusiness: String(formData.get("wardBusiness") ?? ""),
    stakeBusiness: formData.get("stakeBusiness") === "on",
    sacramentHymn: String(formData.get("sacramentHymn") ?? ""),
    speakers: String(formData.get("speakers") ?? ""),
    musicalNumbers: String(formData.get("musicalNumbers") ?? ""),
    closingHymn: String(formData.get("closingHymn") ?? ""),
    closingPrayer: String(formData.get("closingPrayer") ?? ""),
  };

  const parsed = meetingSchema.safeParse(raw);

  if (!parsed.success) {
    return {
      success: false as const,
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const speakers = parseSpeakers(parsed.data.speakers);
  const musicalNumbers = parseMusicalNumbers(parsed.data.musicalNumbers);

  const speakersResult = z.array(
    z.object({
      name: z.string().min(1, "Each speaker needs a name."),
      topic: z.string().optional(),
    })
  ).safeParse(speakers);

  const musicResult = z.array(
    z.object({
      title: z.string().min(1, "Each musical number needs a title."),
      performer: z.string().min(1, "Each musical number needs a performer."),
    })
  ).safeParse(musicalNumbers);

  if (!speakersResult.success || !musicResult.success) {
    return {
      success: false as const,
      errors: {
        ...(!speakersResult.success
          ? { speakers: ["Enter each speaker as Name | Topic."] }
          : {}),
        ...(!musicResult.success
          ? { musicalNumbers: ["Enter each musical number as Title | Performer."] }
          : {}),
      },
    };
  }

  const data: MeetingInput = {
    ...parsed.data,
    announcements: parseList(parsed.data.announcements),
    wardBusiness: parseList(parsed.data.wardBusiness),
    speakers: speakersResult.data,
    musicalNumbers: musicResult.data,
  };

  return { success: true as const, data };
}

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) redirect("/login");
}

export type MeetingActionState = {
  errors?: Record<string, string[] | undefined>;
  message?: string;
};

export async function createMeeting(
  _previousState: MeetingActionState,
  formData: FormData
): Promise<MeetingActionState> {
  await requireAdmin();
  const result = readMeeting(formData);
  if (!result.success) return { errors: result.errors };

  let id: number;

  try {
    id = await insertMeeting(result.data);
  } catch (error) {
    console.error("Create meeting failed:", error);
    return {
      message: "Unable to create meeting. Check whether this date already exists.",
    };
  }

  revalidatePath("/meetings");
  revalidatePath("/admin");
  redirect(`/meetings/${id}`);
}

export async function updateMeeting(
  id: number,
  _previousState: MeetingActionState,
  formData: FormData
): Promise<MeetingActionState> {
  await requireAdmin();
  if (!Number.isInteger(id) || id <= 0) {
    return { message: "Invalid meeting ID." };
  }

  const result = readMeeting(formData);
  if (!result.success) return { errors: result.errors };

  let updated: boolean;

  try {
    updated = await saveMeeting(id, result.data);
  } catch (error) {
    console.error("Update meeting failed:", error);
    return {
      message: "Unable to update meeting. Check whether this date already exists.",
    };
  }

  if (!updated) return { message: "Meeting not found." };

  revalidatePath("/meetings");
  revalidatePath(`/meetings/${id}`);
  revalidatePath("/admin");
  redirect(`/meetings/${id}`);
}

export async function deleteMeeting(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Invalid meeting ID.");
  }

  try {
    const deleted = await removeMeeting(id);
    if (!deleted) throw new Error("Meeting not found.");
  } catch (error) {
    console.error("Delete meeting failed:", error);
    throw new Error("Unable to delete meeting.");
  }

  revalidatePath("/meetings");
  revalidatePath("/admin");
  redirect("/admin");
}




