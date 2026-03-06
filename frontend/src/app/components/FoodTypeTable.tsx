"use client";

import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, type FoodType } from "../lib/api";

export default function FoodTypeTable() {
    const [foodTypes, setFoodTypes] = useState<FoodType[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchFoodTypes = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/food-types`);
            const data: FoodType[] = await res.json() as FoodType[];
            setFoodTypes(data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchFoodTypes();
    }, [fetchFoodTypes]);

    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
                <p className="text-lg font-semibold text-gray-700">All Food Types</p>
                <button
                    onClick={() => fetchFoodTypes()}
                    disabled={loading}
                    className="rounded-lg border border-gray-300 px-4 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
                >
                    {loading ? "Loading…" : "Refresh"}
                </button>
            </div>
            <table className="w-full text-left text-sm">
                <thead>
                    <tr className="border-b border-gray-200">
                        <th className="pb-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                            Global ID
                        </th>
                        <th className="pb-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                            Name
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                    {foodTypes.map((ft) => (
                        <tr key={ft.globalid}>
                            <td className="py-2">{ft.globalid}</td>
                            <td className="py-2">{ft.name}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
