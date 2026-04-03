"use client";

import { API_BASE_URL } from "@/app/lib/api";
import { UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface ShelfOwner {
  userid: number;
  username: string;
  color: string;
}

interface SharedWithUsersListProps {
  containerid: number;
  userid: number;
}

export function SharedWithUsersList({
  containerid,
  userid: _userid,
}: SharedWithUsersListProps) {
  const router = useRouter();
  const [owners, setOwners] = useState<ShelfOwner[]>([]);

  useEffect(() => {
    if (containerid <= 0) {
      return;
    }

    async function loadOwners(): Promise<void> {
      try {
        const response = await fetch(
          `${API_BASE_URL}/v1/containers/${containerid}/shelf-owners`,
          { method: "GET" },
        );

        if (response.status === 404) {
          setOwners([]);
          return;
        }

        if (!response.ok) {
          console.error(
            `GET /v1/containers/${containerid}/shelf-owners failed:`,
            response.status,
          );
          return;
        }

        const data = (await response.json()) as ShelfOwner[];
        setOwners(data);
      } catch (error) {
        console.error(error);
      }
    }

    void loadOwners();
  }, [containerid]);

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-gray-800">Shared With</h2>
      <div className="flex flex-col gap-3">
        {owners.map((owner) => (
          <div key={owner.userid} className="flex items-center gap-2">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full font-bold text-white"
              style={{ backgroundColor: owner.color ?? "#6b7280" }}
            >
              {owner.username.charAt(0).toUpperCase()}
            </div>
            <span className="font-medium text-gray-700">{owner.username}</span>
          </div>
        ))}
        <button
          onClick={() => {
            router.push(`/add-user?containerid=${containerid}`);
          }}
          className="mt-2 flex items-center gap-2 font-medium text-blue-600 hover:text-blue-700"
        >
          <UserPlus size={20} />
          <span>Add User</span>
        </button>
      </div>
    </div>
  );
}
