"use client";

import { useActionState } from "react";
import type { Meeting } from "@/types/meeting";
import type { MeetingActionState } from "@/lib/actions";

type MeetingFormProps = {
  action: (
    state: MeetingActionState,
    formData: FormData
  ) => Promise<MeetingActionState>;
  meeting?: Meeting;
  submitLabel: string;
};

const initialState: MeetingActionState = {};

export default function MeetingForm({
  action,
  meeting,
  submitLabel,
}: MeetingFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  function fieldError(name: string) {
    const message = state.errors?.[name]?.[0];
    return message ? (
      <p id={`${name}-error`} className="text-sm text-red-700">
        {message}
      </p>
    ) : null;
  }

  function errorDescription(name: string) {
    return state.errors?.[name]?.length ? `${name}-error` : undefined;
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900";

  return (
    <form action={formAction} className="space-y-5 rounded-xl border bg-white p-6 shadow-sm">
      {state.message && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
          {state.message}
        </p>
      )}

      <div>
        <label htmlFor="date" className="font-semibold">Meeting date</label>
        <input id="date" name="date" type="date" required defaultValue={meeting?.date ?? ""} className={inputClass} aria-describedby={errorDescription("date")} />
        {fieldError("date")}
      </div>

      <div>
        <label htmlFor="type" className="font-semibold">Meeting type</label>
        <select id="type" name="type" defaultValue={meeting?.type ?? "regular"} className={inputClass}>
          <option value="regular">Regular</option>
          <option value="testimony">Testimony</option>
          <option value="stake">Stake</option>
          <option value="general">General</option>
        </select>
        {fieldError("type")}
      </div>

      {([
        ["presiding", "Presiding"],
        ["conducting", "Conducting"],
        ["openingHymn", "Opening hymn"],
        ["openingPrayer", "Opening prayer"],
        ["sacramentHymn", "Sacrament hymn"],
        ["closingHymn", "Closing hymn"],
        ["closingPrayer", "Closing prayer"],
      ] as const).map(([name, label]) => (
        <div key={name}>
          <label htmlFor={name} className="font-semibold">{label}</label>
          <input id={name} name={name} required defaultValue={meeting?.[name] ?? ""} className={inputClass} aria-describedby={errorDescription(name)} />
          {fieldError(name)}
        </div>
      ))}

      <div>
        <label htmlFor="announcements" className="font-semibold">Announcements (one per line)</label>
        <textarea id="announcements" name="announcements" rows={3} defaultValue={meeting?.announcements.join("\n") ?? ""} className={inputClass} aria-describedby={errorDescription("announcements")} />
        {fieldError("announcements")}
      </div>

      <div>
        <label htmlFor="wardBusiness" className="font-semibold">Ward business (one per line)</label>
        <textarea id="wardBusiness" name="wardBusiness" rows={3} defaultValue={meeting?.wardBusiness.join("\n") ?? ""} className={inputClass} aria-describedby={errorDescription("wardBusiness")} />
        {fieldError("wardBusiness")}
      </div>

      <div className="flex items-center gap-3">
        <input id="stakeBusiness" name="stakeBusiness" type="checkbox" defaultChecked={meeting?.stakeBusiness ?? false} className="h-4 w-4" />
        <label htmlFor="stakeBusiness" className="font-semibold">Stake business included</label>
      </div>

      <div>
        <label htmlFor="speakers" className="font-semibold">Speakers (one per line: Name | Topic)</label>
        <textarea id="speakers" name="speakers" rows={4} defaultValue={meeting?.speakers.map((s) => `${s.name}${s.topic ? ` | ${s.topic}` : ""}`).join("\n") ?? ""} className={inputClass} aria-describedby={errorDescription("speakers")} />
        {fieldError("speakers")}
      </div>

      <div>
        <label htmlFor="musicalNumbers" className="font-semibold">Musical numbers (one per line: Title | Performer)</label>
        <textarea id="musicalNumbers" name="musicalNumbers" rows={3} defaultValue={meeting?.musicalNumbers.map((m) => `${m.title} | ${m.performer}`).join("\n") ?? ""} className={inputClass} aria-describedby={errorDescription("musicalNumbers")} />
        {fieldError("musicalNumbers")}
      </div>

      <p aria-live="polite" className="text-sm text-gray-600">
        {pending ? "Saving meeting..." : ""}
      </p>

      <button type="submit" disabled={pending} className="rounded-lg bg-blue-800 px-5 py-3 font-semibold text-white hover:bg-blue-900 disabled:opacity-50">
        {pending ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
