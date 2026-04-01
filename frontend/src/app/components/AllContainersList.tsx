"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, type Container } from "../lib/api";

export default function AllContainersList() {
    const searchParams = useSearchParams();
    const userid = searchParams.get('userid')
  const router = useRouter();
  const [containers, setContainers] = useState<Container[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchContainers= useCallback(async () => {
    setLoading(true);
    try {
        const res = await fetch(`${API_BASE_URL}/users/${userid}/fridges`);
        //load all fridges
        //GET users/userid/fridges
        const data: Container[] = await res.json() as Container[];
        setContainers(data); 
    } finally {
        setLoading(false);
    }
}, []);

useEffect(() => {
    void fetchContainers();
}, [fetchContainers]);

//
return (//dynamically adds more fridge buttons
    containers.map((container) => (
        <button
        key ={container.containerid}
      type="button"
      onClick={() => router.push(`/fridges?containerid=${container.containerid}&userid=${userid}`)}
      className="w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-sm text-lg font-semibold text-gray-700"
    >
      {container ? container.name: "Loading container"}

    </button>
    ))

  );
}