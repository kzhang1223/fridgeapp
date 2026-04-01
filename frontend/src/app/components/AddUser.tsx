"use client";

import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, type User } from "../lib/api";
import { useSearchParams } from "next/navigation";

export default function InputIDForm() {
    const searchParams = useSearchParams(); 
    const containerid = searchParams.get('containerid');
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [loadingSave, setLoadingSave] = useState(false);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/v1/users`);
            console.log("Fetch status:", res.status);
            const data: User[] = await res.json() as User[];
            setUsers(data);
        } finally {
            setLoading(false);
        }
    }, []);

  useEffect(() => {
    void fetchUsers();
}, [fetchUsers]);

async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    
    e.preventDefault();
    if (loadingSave) return;
    const form = e.currentTarget;
    const userId = (form.elements.namedItem("users") as HTMLSelectElement).value;
    if (!userId) {
        alert("Please select a user");
        return;
      }
    setLoadingSave(true);

    const body: Record<string, unknown> = //TODO: update when needed
    { 
        containerid: containerid 
    };

    let response: Response | null = null;
    try { 
        response = await fetch(`${API_BASE_URL}/v1/users/${userId}/containers`, {//TODO: update when needed
             method: "POST", 
             headers: { "Content-Type": "application/json" }, 
             body: JSON.stringify(body), 
            });
    } catch { 
        return;
    } finally {
        if (response?.ok) {
            form.reset();
            console.log("POST /v1/users/${userId}/containers succeeded:", response.status, body);
            window.confirm("User Added!");
        }
        setLoadingSave(false); }
}

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <form onSubmit={handleSave} className="flex flex-col gap-4">
    <div className="flex flex-col gap-1">
          <span className="mb-1 text-gray-700">Add User to Fridge/Freezer</span>
          <select
            name="users" required
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          >
            <option value="">Select User</option>
            {users.map((user) => (
              <option key={user.userid} value={user.userid}>
                {user.username}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={loadingSave}
          className="mt-2 rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loadingSave ? "Adding..." : "Add"}
        </button>
        {loadingSave && <p className="text-sm text-gray-600">Saving details...</p>}
        </form>
    </div>
  );
}
