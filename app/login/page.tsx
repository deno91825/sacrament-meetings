import type { Metadata } from "next";
import { authenticate } from "./actions";

export const metadata: Metadata = {
  title: "Admin Login | Sacrament Meeting Planner",
  description: "Sign in to manage sacrament meeting programs.",
};

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md rounded-lg bg-white p-8 shadow">
      <h1 className="mb-2 text-2xl font-bold">Admin Login</h1>
      <p className="mb-6 text-gray-600">
        Sign in to manage sacrament meetings.
      </p>

      <form action={authenticate} className="space-y-4">
        <div>
          <label htmlFor="email" className="mb-1 block font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="w-full rounded border p-3"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1 block font-medium">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            className="w-full rounded border p-3"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded bg-blue-700 px-4 py-3 font-semibold text-white hover:bg-blue-800"
        >
          Sign In
        </button>
      </form>
    </div>
  );
}
