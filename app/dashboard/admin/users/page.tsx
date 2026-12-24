"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Users, Mail, ShieldAlert, ShieldCheck, Search, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { tokenAccessClient } from "@/lib/token-access-client";
import { API_URL } from "@/lib/api";

type UserItem = {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: string;
  isBlocked?: boolean;
};

const ROLE_OPTIONS = ["Customer", "Store Manager", "Admin"];
const FILTER_TABS = ["All", "Customer", "Store Manager", "Admin"];

export default function ManageUsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [blockTarget, setBlockTarget] = useState<UserItem | null>(null);

  useEffect(() => {
    tokenAccessClient()
      .then((jwtToken) =>
        fetch(`${API_URL}/admin/users`, {
          headers: { authorization: `Bearer ${jwtToken}` },
        })
      )
      .then((res) => res.json())
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, []);

  const handleRoleChange = async (userId: string, newRole: string) => {
    setUpdatingId(userId);
    try {
      const jwtToken = await tokenAccessClient();
      const res = await fetch(`${API_URL}/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({ role: newRole }),
      });
      if (!res.ok) throw new Error("Failed");

      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
      );
      toast.success(`Role updated to "${newRole}".`);
    } catch {
      toast.error("Could not update user role.");
    } finally {
      setUpdatingId(null);
    }
  };

  const confirmToggleBlock = async () => {
    if (!blockTarget) return;
    const nextBlocked = !blockTarget.isBlocked;

    setUpdatingId(blockTarget._id);
    try {
      const jwtToken = await tokenAccessClient();
      const res = await fetch(
        `${API_URL}/admin/users/${blockTarget._id}/block`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${jwtToken}`,
          },
          body: JSON.stringify({ isBlocked: nextBlocked }),
        }
      );
      if (!res.ok) throw new Error("Failed");

      setUsers((prev) =>
        prev.map((u) =>
          u._id === blockTarget._id ? { ...u, isBlocked: nextBlocked } : u
        )
      );
      toast.success(
        `${blockTarget.name} has been ${nextBlocked ? "blocked" : "unblocked"}.`
      );
    } catch {
      toast.error("Could not update user status.");
    } finally {
      setUpdatingId(null);
      setBlockTarget(null);
    }
  };

  const normalizedRole = (r: string) => (r === "Normal User" ? "Customer" : r);

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchesRole =
      roleFilter === "All" || normalizedRole(u.role) === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
          ADMIN PANEL
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Manage All Users
        </h1>
        <p className="mt-1 text-sm text-[#003B2F]/65">
          Control user roles (Customer / Store Manager / Admin) and block or
          unblock accounts.
        </p>
      </div>

      {/* Search + Role Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#003B2F]/45" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="h-10 rounded-full border-[#003B2F]/15 bg-white pl-10 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setRoleFilter(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                roleFilter === tab
                  ? "bg-[#003B2F] text-[#A6E22E]"
                  : "border border-[#003B2F]/15 bg-white text-[#003B2F]/75 hover:border-[#2FA84F]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-16 animate-pulse rounded-2xl bg-[#003B2F]/10"
            />
          ))}
        </div>
      ) : filteredUsers.length === 0 ? (
        <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Users className="h-10 w-10 text-[#003B2F]/35" />
            <h2 className="mt-3 text-lg font-extrabold">No users found</h2>
            <p className="mt-1 text-sm text-[#003B2F]/60">
              Try changing your search or role filter.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden rounded-3xl border-[#003B2F]/10 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-[#FAF7F0] text-xs font-bold uppercase tracking-wider text-[#003B2F]/65">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#003B2F]/10">
                {filteredUsers.map((user) => {
                  const isBlocked = Boolean(user.isBlocked);
                  const roleValue = normalizedRole(user.role);
                  return (
                    <tr key={user._id} className="hover:bg-[#FAF7F0]/50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {user.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={user.image}
                              alt={user.name}
                              className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-[#A6E22E]"
                            />
                          ) : (
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#003B2F] text-sm font-extrabold text-[#A6E22E]">
                              {user.name?.charAt(0).toUpperCase() || "U"}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-extrabold">
                              {user.name}
                            </p>
                            <p className="flex items-center gap-1 truncate text-xs text-[#003B2F]/60">
                              <Mail className="h-3 w-3 shrink-0" />
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <Badge
                          className={`rounded-full border-0 text-xs font-bold ${
                            isBlocked
                              ? "bg-red-100 text-red-700"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {isBlocked ? "Blocked" : "Active"}
                        </Badge>
                      </td>

                      <td className="px-6 py-4">
                        <select
                          value={roleValue}
                          disabled={updatingId === user._id}
                          onChange={(e) =>
                            handleRoleChange(user._id, e.target.value)
                          }
                          className="h-9 cursor-pointer rounded-full border border-[#003B2F]/20 bg-[#FAF7F0] px-3 text-xs font-bold text-[#003B2F] outline-none focus:border-[#2FA84F]"
                        >
                          {ROLE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <Button
                          size="sm"
                          disabled={updatingId === user._id}
                          onClick={() => setBlockTarget(user)}
                          className={`rounded-full font-bold ${
                            isBlocked
                              ? "bg-[#A6E22E] text-[#003B2F] hover:bg-[#95cf24]"
                              : "bg-red-50 text-red-700 hover:bg-red-100"
                          }`}
                        >
                          {isBlocked ? (
                            <>
                              <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
                              Unblock
                            </>
                          ) : (
                            <>
                              <ShieldAlert className="mr-1.5 h-3.5 w-3.5" />
                              Block
                            </>
                          )}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Block Confirmation Modal */}
      {blockTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setBlockTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-6 text-[#003B2F] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">
                {blockTarget.isBlocked ? "Unblock User?" : "Block User?"}
              </h2>
              <button
                type="button"
                onClick={() => setBlockTarget(null)}
                aria-label="Close modal"
                className="rounded-full p-1 text-[#003B2F]/60 hover:bg-[#FAF7F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-[#003B2F]/70">
              Are you sure you want to{" "}
              <span className="font-bold">
                {blockTarget.isBlocked ? "unblock" : "block"}
              </span>{" "}
              <span className="font-bold">{blockTarget.name}</span>?
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setBlockTarget(null)}
                className="rounded-full border-[#003B2F]/20 font-bold"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmToggleBlock}
                disabled={updatingId === blockTarget._id}
                className={`rounded-full font-bold ${
                  blockTarget.isBlocked
                    ? "bg-[#A6E22E] text-[#003B2F] hover:bg-[#95cf24]"
                    : "bg-red-600 text-white hover:bg-red-700"
                }`}
              >
                Confirm
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
