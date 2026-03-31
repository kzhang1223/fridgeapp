"use client";

import { QuickActionsList } from "./components/QuickActionsList";

/**
 * Example component for the right sidebar.
 */
export function RightSideBar() {
  return (
    <aside className="flex w-full flex-col items-center gap-4 border-l border-gray-200 bg-white p-4 md:w-1/5 md:items-start">
      <QuickActionsList />
    </aside>
  );
}
