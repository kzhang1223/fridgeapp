"use client";

import type { FridgeItem } from "../types/types";
 
interface ItemBadgeProps {
  item: FridgeItem;
  onClick: () => void;
}

export function ItemBadge({ item, onClick }: ItemBadgeProps) {
  return (
    <div className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
      <button onClick={onClick} className="cursor-pointer">
      {item.name} <span className="ml-1 text-blue-400">x{item.qty}</span>
      </button>
    </div>
  );
}
