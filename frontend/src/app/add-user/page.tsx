"use client";

import AddUser from "../components/AddUser";
import BackButton from "../components/BackButton";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-8">
        <header className="text-center space-y-2">
        </header>
        <AddUser />

        <div className="flex justify-center">
          <BackButton />
        </div>
      </div>
    </main>
  );
}