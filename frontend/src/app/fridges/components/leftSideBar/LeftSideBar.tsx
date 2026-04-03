"use client";
import { BackButton } from "./components/BackButton";
import { SharedWithUsersList } from "./components/SharedWithUsersList";

/**
 * Component for the left sidebar of the fridge view page.
 */
interface LeftSideBarProps {
  containerid: number;
  userid: number;
}

export function LeftSideBar({ containerid, userid }: LeftSideBarProps) {
  return (
    <aside className="flex w-full flex-col justify-between border-r border-gray-200 bg-white p-4 md:w-1/5">
      <SharedWithUsersList containerid={containerid} userid={userid} />
      <BackButton />
    </aside>
  );
}
