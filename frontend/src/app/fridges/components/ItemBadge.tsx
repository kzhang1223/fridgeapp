"use client";

import { useRouter } from "next/navigation";
import type { FridgeItem } from "../types/types";

interface ItemBadgeProps {
  item: FridgeItem;
}

export function ItemBadge({ item }: ItemBadgeProps) {
  const router = useRouter();
  const handleClick = () => {
    router.push(`/view-food/${encodeURIComponent(item.foodid)}`);
  };

  return (
    <div className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
      <button onClick={handleClick} className="cursor-pointer">
        {item.name} <span className="ml-1 text-blue-400">x{item.quantity}</span>
      </button>
    </div>
  );
}
