"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, type Container } from "../lib/api";

export default function AllContainersList() {
  const router = useRouter();
  const [containers, setContainers] = useState<Container[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchContainers= useCallback(async () => {
    setLoading(true);
    try {
        const res = await fetch(`${API_BASE_URL}/v1/container/4`);///TODO: change so it gets all containers from user
        const data: Container[] = await res.json() as Container[];
        setContainers(data); ///TODO: currently only gets first fridge to prove functionality
    } finally {
        setLoading(false);
    }
}, []);

useEffect(() => {
    void fetchContainers();
}, [fetchContainers]);

return (//dynamically adds more fridge buttons
    containers.map((container) => (
        <button
        key ={container.containerid}
      type="button"
      onClick={() => router.push(`/fridge/${container.containerid}`)}
      className="w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-sm text-lg font-semibold text-gray-700"
    >
      {container ? container.name: "Loading container"}
      
    </button>
    ))
    
  );
}
