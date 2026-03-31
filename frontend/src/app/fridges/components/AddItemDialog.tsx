"use client";

import type { NewItemFormData } from "../types/types";

interface AddItemDialogProps {
  formData: NewItemFormData;
  onFieldChange: (field: keyof NewItemFormData, value: string | number) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export function AddItemDialog({
  formData,
  onFieldChange,
  onConfirm,
  onCancel,
}: AddItemDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="p-6">
          <h2 className="mb-4 text-xl font-bold text-gray-800">
            Add Item to Shelf
          </h2>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Item Name
              </label>
              <input
                type="text"
                placeholder="e.g., Apples"
                value={formData.name}
                onChange={(e) => onFieldChange("name", e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Quantity
              </label>
              <input
                type="number"
                min="1"
                value={formData.qty}
                onChange={(e) =>
                  onFieldChange("qty", parseInt(e.target.value, 10) || 1)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Expiration Date
              </label>
              <input
                type="date"
                value={formData.exp}
                onChange={(e) => onFieldChange("exp", e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
          <button
            onClick={onCancel}
            className="rounded-lg px-4 py-2 font-medium text-gray-600 transition-colors hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={!formData.name.trim()}
            className="rounded-lg bg-blue-500 px-4 py-2 font-medium text-white shadow-sm transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add Item
          </button>
        </div>
      </div>
    </div>
  );
}
