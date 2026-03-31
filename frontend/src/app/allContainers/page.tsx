import AllContainersList from "../components/AllContainersList";
import BackButtonToFridge from "../components/BackButtonToFridge";
import AddContainerButton from "../components/addContainerButton";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="space-y-2">
        </header>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <AllContainersList/>
        </section>
        
        <div className="flex justify-center mt-6"> 
            <AddContainerButton /> 
        </div>
        <BackButtonToFridge/>
        
      </div>
    </main>
  );
}
