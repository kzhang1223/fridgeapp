import BackButton from "../components/BackButtonToFridge";
import PromotionsList from "../components/PromotionsList";

export default function PromotionsPage() {
  return (
    <main className="min-h-screen bg-linear-to-br from-blue-50 to-green-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Promotions
          </h1>
          <p className="mt-2 text-sm text-gray-600 sm:text-base">
            Current promotions for items in your fridge!
          </p>
        </header>

        <PromotionsList />

        <div className="flex justify-center">
          <BackButton />
        </div>
      </div>
    </main>
  );
}
