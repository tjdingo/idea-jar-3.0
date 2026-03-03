import { UserButton } from "@clerk/nextjs";

import { DashboardApp } from "@/components/dashboard-app";

export default function DashboardPage() {
  return (
    <div>
      <header className="flex items-center justify-between border-b px-6 py-3">
        <p className="font-medium">Idea Jar</p>
        <UserButton />
      </header>
      <DashboardApp />
    </div>
  );
}
