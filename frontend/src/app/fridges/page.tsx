"use client";

import { LeftSideBar } from "./components/leftSideBar/LeftSideBar";
import { RightSideBar } from "./components/rightSideBar/RightSideBar";
import { ShelfSection } from "./components/ShelfSection";
import { useFridgeState } from "./hooks/useFridgeState";

export default function FridgeViewPage() {
  const { shelves, addShelf } = useFridgeState();

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 md:flex-row">
      <LeftSideBar />
      <main className="flex w-full flex-1 flex-col items-center p-6 md:w-3/5 md:p-10">
        <div className="w-full max-w-2xl">
          <h1 className="mb-6 text-2xl font-bold text-gray-800">My Fridge</h1>
          <div className="flex flex-col gap-6 rounded-4xl border-8 border-gray-300 bg-gray-100 p-4 shadow-xl md:p-6">
            <ShelfSection
              title="Fridge"
              type="fridge"
              shelves={shelves}
              onAddShelf={addShelf}
            />
            <div className="h-4 w-full rounded-full bg-gray-300 shadow-inner" />
            <ShelfSection
              title="Freezer"
              type="freezer"
              shelves={shelves}
              onAddShelf={addShelf}
            />
          </div>
        </div>
      </main>
      <RightSideBar />
    </div>
  );
}
