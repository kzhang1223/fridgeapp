import CreateFoodTypeForm from "./components/CreateFoodTypeForm";
import DeleteFoodTypeForm from "./components/DeleteFoodTypeForm";
import FoodTypeTable from "./components/FoodTypeTable";
import RenameFoodTypeForm from "./components/RenameFoodTypeForm";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        <CreateFoodTypeForm />
        <DeleteFoodTypeForm />
        <RenameFoodTypeForm />
        <FoodTypeTable />
      </div>
    </div>
  );
}
