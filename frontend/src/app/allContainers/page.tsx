import Link from "next/link";
import AllContainersList from "../components/AllContainersList";
import BackButton from "../components/BackButton";
import AddContainerButton from "../components/addContainerButton";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="space-y-2"></header>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <AllContainersList />
        </section>

        <div className="mt-6 flex justify-center">
          <AddContainerButton />
        </div>
        <Link href={"/login"}>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-lg bg-green-500 px-5 py-2 text-sm font-medium text-white shadow-sm transition-colors duration-200 hover:bg-green-600 focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Back
          </button>
        </Link>
      </div>
    </main>
  );
}
