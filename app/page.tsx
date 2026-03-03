import Link from "next/link";
import { SignedIn, SignedOut } from "@clerk/nextjs";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 px-6 py-16">
      <h1 className="text-4xl font-semibold">Idea Jar</h1>
      <p className="max-w-2xl text-zinc-600">
        Reduce decision fatigue with shared jars, scheduled events, and an assistant that helps you pick great places.
      </p>
      <SignedOut>
        <div className="flex gap-3">
          <Link href="/sign-in" className="rounded-md border px-4 py-2">
            Sign in
          </Link>
          <Link href="/sign-up" className="rounded-md bg-black px-4 py-2 text-white">
            Sign up
          </Link>
        </div>
      </SignedOut>
      <SignedIn>
        <Link href="/dashboard" className="w-fit rounded-md bg-black px-4 py-2 text-white">
          Open dashboard
        </Link>
      </SignedIn>
    </main>
  );
}
