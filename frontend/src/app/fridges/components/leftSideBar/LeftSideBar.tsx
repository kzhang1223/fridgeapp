"use client";
import { BackButton } from "./components/BackButton";
import { SharedWithUsersList } from "./components/SharedWithUsersList";

/**
 * Example component for the left sidebar.
 * TODO: Implement backend data fetching to get users who
 *       share this fridge.
 */
export function LeftSideBar() {
  return (
    <aside className="flex w-full flex-col justify-between border-r border-gray-200 bg-white p-4 md:w-1/5">
      <SharedWithUsersList />
      <BackButton />
    </aside>
  );
}
