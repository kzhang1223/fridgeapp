"use client";

import { useParams } from "next/navigation";
import ViewFoodPage from "../page";

export default function ViewFoodIdPage() {
  const params = useParams();
  const { id } = params;
  return <ViewFoodPage id={id} />;
}
