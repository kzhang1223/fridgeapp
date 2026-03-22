import CreateNewUserButton from "./components/CreateNewUserButton";
import InputIDForm from "./components/InputIDForm";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Fridge App
          </h1>
          <p className="text-sm text-gray-600">
            Find an existing user or create a new one.
          </p>
        </header>

        <InputIDForm />

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="mb-4 text-lg font-semibold text-gray-700">
            Create a new user
          </p>
          <CreateNewUserButton />
        </section>
      </div>
    </main>
  );
}
