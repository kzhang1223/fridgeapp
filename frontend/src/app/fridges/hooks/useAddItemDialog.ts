"use client";

import { useState } from "react";

import { createNewItemFormData } from "../lib/fridgeUtils";
import type { NewItemFormData } from "../types/types";

export function useAddItemDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeShelfId, setActiveShelfId] = useState<number | null>(null);
  const [formData, setFormData] = useState<NewItemFormData>(
    createNewItemFormData(),
  );

  const open = (shelfId: number) => {
    setActiveShelfId(shelfId);
    setFormData(createNewItemFormData());
    setIsOpen(true);
  };

  const close = () => setIsOpen(false);

  const updateField = (
    field: keyof NewItemFormData,
    value: string | number,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return { isOpen, activeShelfId, formData, open, close, updateField };
}
