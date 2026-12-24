"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Users, Mail, ShieldCheck, ShieldOff, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { API_URL } from "@/lib/api";
import { tokenAccessClient } from "@/lib/token-access-client";

type Manager = {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: string;
  isActive?: boolean;
  createdAt?: string;
};

export default function ManageManagersPage() {
  const [managers, setManagers] = useState<Manager[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<Manager | null>(null);

  useEffect(() => {
    tokenAccessClient()
      .then((jwtToken) =>
        fetch(`${API_URL}/admin/managers`, {
          headers: {
            authorization: `Bearer ${jwtToken}`,
          },
        })
      )
      .then((res) => res.json())
      .then((data) => setManagers(Array.isArray(data) ? data : []))
      .catch(() => setManagers([]))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleStatus = async (manager: Manager) => {
    const currentlyActive = manager.isActive !== false;
    const nextActive = !currentlyActive;

    setUpdatingId(manager._id);
    try {
      const jwtToken = await tokenAccessClient();
      const res = await fetch(`${API_URL}/admin/managers/${manager._id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({ isActive: nextActive }),
      });

      if (!res.ok) {
        throw new Error("Failed to update status");
      }

      setManagers((prev) =>
        prev.map((m) =>
          m._id === manager._id ? { ...m, isActive: nextActive } : m
        )
      );
      toast.success(
        `${manager.name} is now ${nextActive ? "Active" : "Inactive"}.`
      );
    } catch {
      toast.error("Could not update manager status.");
    } finally {
      setUpdatingId(null);
      setConfirmTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
          ADMIN PANEL
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Manage Store Managers
        </h1>
        <p className="mt-1 text-sm text-[#003B2F]/65">
          View all registered Store Managers and activate or deactivate their
          accounts.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-3xl bg-[#003B2F]/10"
            />
          ))}
        </div>
      ) : managers.length === 0 ? (
        <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF7F0] text-[#003B2F]/40">
              <Users className="h-7 w-7" />
            </span>
            <h2 className="mt-4 text-lg font-extrabold">
              No store managers found
            </h2>
            <p className="mt-1 text-sm text-[#003B2F]/60">
              Registered Store Managers will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {managers.map((manager) => {
            const isActive = manager.isActive !== false;
            return (
              <Card
                key={manager._id}
                className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm"
              >
                <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
                  <div className="flex min-w-0 items-center gap-4">
                    {manager.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={manager.image}
                        alt={manager.name}
                        className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-[#A6E22E]"
                      />
                    ) : (
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#003B2F] text-base font-extrabold text-[#A6E22E]">
                        {manager.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-base font-extrabold">
                          {manager.name}
                        </p>
                        <Badge
                          className={`rounded-full border-0 text-[11px] font-bold ${
                            isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-[#003B2F]/65">
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                        {manager.email}
                      </p>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    disabled={updatingId === manager._id}
                    onClick={() => setConfirmTarget(manager)}
                    className={`rounded-full font-bold ${
                      isActive
                        ? "bg-red-50 text-red-700 hover:bg-red-100"
                        : "bg-[#A6E22E] text-[#003B2F] hover:bg-[#95cf24]"
                    }`}
                  >
                    {isActive ? (
                      <>
                        <ShieldOff className="mr-1.5 h-3.5 w-3.5" />
                        Deactivate
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
                        Activate
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setConfirmTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 text-[#003B2F] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">
                {confirmTarget.isActive !== false
                  ? "Deactivate Manager?"
                  : "Activate Manager?"}
              </h2>
              <button
                type="button"
                onClick={() => setConfirmTarget(null)}
                aria-label="Close modal"
                className="rounded-full p-1 text-[#003B2F]/60 hover:bg-[#FAF7F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-[#003B2F]/70">
              Are you sure you want to{" "}
              <span className="font-bold">
                {confirmTarget.isActive !== false ? "deactivate" : "activate"}
              </span>{" "}
              <span className="font-bold">{confirmTarget.name}</span>?
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setConfirmTarget(null)}
                className="rounded-full border-[#003B2F]/20 font-bold"
              >
                Cancel
              </Button>
              <Button
                disabled={updatingId === confirmTarget._id}
                onClick={() => handleToggleStatus(confirmTarget)}
                className={`rounded-full font-bold ${
                  confirmTarget.isActive !== false
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-[#A6E22E] text-[#003B2F] hover:bg-[#95cf24]"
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
