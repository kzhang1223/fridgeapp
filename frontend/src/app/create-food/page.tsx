import BackButtonToFridge from "../components/BackButtonToFridge";
import CreateFoodForm from "../components/CreateFoodForm";

export default function CreateFoodPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-green-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex w-full max-w-2xl flex-col gap-8 rounded-2xl border border-gray-200 bg-white p-8 shadow-lg">
        <h1 className="mb-2 text-center text-3xl font-extrabold tracking-tight text-gray-900">
          Create Food
        </h1>
        <CreateFoodForm />
        <div className="mt-4 flex justify-center">
          <BackButtonToFridge />
        </div>
      </div>
    </main>
  );
}
