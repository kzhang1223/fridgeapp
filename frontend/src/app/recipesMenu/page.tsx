import RecipesTable from "../components/recipesTable";

import BackButton from "../components/BackButton";


export default function HomePage() {
  return (

    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="space-y-2">
        </header>
        <RecipesTable/>


        <div className="mt-6 flex justify-center" style={{ gap: "20px" }}>
        <BackButton/>
        </div>

      </div>
    </main>


  );
}
