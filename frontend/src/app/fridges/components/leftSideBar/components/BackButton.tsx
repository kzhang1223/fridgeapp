"use client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export function BackButton() {
  const searchParams = useSearchParams();
  const userid = searchParams.get('userid');
  return (
    <Link href={userid ? `/allContainers?userid=${userid}` : "/login"}>
      <button className="mt-8 flex items-center gap-2 font-medium text-gray-600 hover:text-gray-800">
        <ArrowLeft size={20} />
        <span>Back</span>
      </button>
    </Link>
  );
}
