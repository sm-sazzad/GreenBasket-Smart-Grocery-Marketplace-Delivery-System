"use client";

import { useEffect, useState } from "react";
import { Receipt, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { API_URL } from "@/lib/api";
import { tokenAccessClient } from "@/lib/token-access-client";

type Transaction = {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  transactionId?: string | null;
  createdAt: string;
};

const FILTER_TABS = ["All", "Paid", "Unpaid"];

export default function ManageTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const query =
      filter === "All" ? "" : `?paymentStatus=${encodeURIComponent(filter)}`;

    tokenAccessClient()
      .then((jwtToken) =>
        fetch(`${API_URL}/orders${query}`, {
          headers: {
            authorization: `Bearer ${jwtToken}`,
          },
        }),
      )
      .then((res) => res.json())
      .then((data) => setTransactions(Array.isArray(data) ? data : []))
      .catch(() => setTransactions([]))
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
          ADMIN PANEL
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Manage Transactions
        </h1>
        <p className="mt-1 text-sm text-[#003B2F]/65">
          Track all customer payments and filter transactions by payment status.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setLoading(true);
                setFilter(tab);
              }}
              className={`rounded-full px-5 py-1.5 text-xs font-bold transition ${
                active
                  ? "bg-[#003B2F] text-[#A6E22E]"
                  : "border border-[#003B2F]/15 bg-white text-[#003B2F]/75 hover:border-[#2FA84F]"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-16 animate-pulse rounded-2xl bg-[#003B2F]/10"
            />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF7F0] text-[#003B2F]/40">
              <Receipt className="h-7 w-7" />
            </span>
            <h2 className="mt-4 text-lg font-extrabold">
              No transactions found
            </h2>
            <p className="mt-1 text-sm text-[#003B2F]/60">
              {filter === "All"
                ? "Payment transactions will appear here once orders are placed."
                : `No ${filter.toLowerCase()} transactions found.`}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden rounded-3xl border-[#003B2F]/10 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-170 text-left text-sm">
              <thead className="bg-[#FAF7F0] text-xs font-bold uppercase tracking-wider text-[#003B2F]/65">
                <tr>
                  <th className="px-6 py-4">Transaction ID</th>
                  <th className="px-6 py-4">Order</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Method</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#003B2F]/10">
                {transactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-[#FAF7F0]/60">
                    <td className="px-6 py-4 font-mono text-xs font-bold">
                      {tx.transactionId
                        ? `${tx.transactionId.slice(0, 18)}…`
                        : "—"}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs font-extrabold">
                      {tx.orderNumber}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold">{tx.customerName}</p>
                      <p className="text-xs text-[#003B2F]/60">
                        {tx.customerEmail}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold">
                      {tx.paymentMethod}
                    </td>
                    <td className="px-6 py-4 font-extrabold text-[#003B2F]">
                      ৳{tx.totalAmount}
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        className={`rounded-full border-0 text-xs font-bold ${
                          tx.paymentStatus === "Paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {tx.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-xs text-[#003B2F]/70">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
