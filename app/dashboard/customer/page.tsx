"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Calendar,
} from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { tokenAccessClient } from "@/lib/token-access-client";

type Order = {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
};

export default function CustomerDashboardPage() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const email = session?.user?.email;
    if (!email) return;

    tokenAccessClient()
      .then((jwtToken) =>
        fetch(`${API_URL}/orders?customerEmail=${encodeURIComponent(email)}`, {
          headers: {
            authorization: `Bearer ${jwtToken}`,
          },
        })
      )
      .then((res) => res.json())
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [session?.user?.email]);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(
    (o) => o.orderStatus.toLowerCase() === "pending",
  ).length;
  const completedOrders = orders.filter((o) =>
    ["delivered", "completed"].includes(o.orderStatus.toLowerCase()),
  ).length;
  const cancelledOrders = orders.filter((o) =>
    ["cancelled", "cancel"].includes(o.orderStatus.toLowerCase()),
  ).length;

  const chartData = [
    { name: "Pending", value: pendingOrders, color: "#F59E0B" },
    { name: "Completed", value: completedOrders, color: "#2FA84F" },
    { name: "Cancelled", value: cancelledOrders, color: "#EF4444" },
    {
      name: "Processing",
      value: Math.max(
        0,
        totalOrders - pendingOrders - completedOrders - cancelledOrders,
      ),
      color: "#3B82F6",
    },
  ].filter((item) => item.value > 0);

  const recentOrders = orders.slice(0, 5);

  const stats = [
    { label: "Total Orders", value: totalOrders, icon: ShoppingBag },
    { label: "Pending Orders", value: pendingOrders, icon: Clock },
    { label: "Completed Orders", value: completedOrders, icon: CheckCircle2 },
    { label: "Cancelled Orders", value: cancelledOrders, icon: XCircle },
  ];

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
    if (s === "delivered" || s === "completed")
      return "bg-emerald-100 text-emerald-800";
    if (s === "cancelled" || s === "cancel") return "bg-red-100 text-red-700";
    if (s === "pending") return "bg-amber-100 text-amber-800";
    return "bg-blue-100 text-blue-800";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
            CUSTOMER OVERVIEW
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            My Grocery Hub
          </h1>
          <p className="mt-1 text-sm text-[#003B2F]/65">
            Track your orders, manage your basket, and reorder favorites.
          </p>
        </div>
        <Button
          nativeButton={false}
          className="w-fit rounded-full bg-[#A6E22E] px-6 font-bold text-[#003B2F] hover:bg-[#95cf24]"
          render={<Link href="/shop" />}
        >
          Browse Shop
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.label}
              className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm"
            >
              <CardContent className="flex items-center justify-between p-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#003B2F]/60">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold">
                    {loading ? "—" : stat.value}
                  </p>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#A6E22E] text-[#003B2F]">
                  <Icon className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Chart + Recent Orders */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Donut Chart */}
        <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm xl:col-span-5">
          <CardContent className="p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#2FA84F]">
              ANALYTICS
            </p>
            <h2 className="mt-0.5 text-lg font-extrabold">
              Order Status Breakdown
            </h2>

            {loading ? (
              <div className="mt-4 h-64 animate-pulse rounded-2xl bg-[#003B2F]/10" />
            ) : chartData.length === 0 ? (
              <div className="flex h-64 items-center justify-center text-sm text-[#003B2F]/55">
                Place your first order to see order analytics.
              </div>
            ) : (
              <div className="mt-4 flex h-64 flex-col items-center justify-center">
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={52}
                        outerRadius={78}
                        paddingAngle={4}
                      >
                        {chartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: "#003B2F",
                          color: "#FAF7F0",
                          borderRadius: "12px",
                          border: "none",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs font-bold">
                  {chartData.map((item) => (
                    <span
                      key={item.name}
                      className="flex items-center gap-1.5 text-[#003B2F]/80"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name} ({item.value})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm xl:col-span-7">
          <CardContent className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#2FA84F]">
                  ACTIVITY
                </p>
                <h2 className="mt-0.5 text-lg font-extrabold">Recent Orders</h2>
              </div>
              <Link
                href="/dashboard/my-orders"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#2FA84F] hover:underline"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-16 animate-pulse rounded-2xl bg-[#003B2F]/10"
                  />
                ))}
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="flex h-52 items-center justify-center text-sm text-[#003B2F]/55">
                No recent orders yet.
              </div>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((order) => (
                  <div
                    key={order._id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF7F0] p-4"
                  >
                    <div>
                      <p className="font-mono text-sm font-extrabold">
                        {order.orderNumber}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-[#003B2F]/60">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="font-extrabold text-[#003B2F]">
                        ৳{order.totalAmount}
                      </span>
                      <Badge
                        className={`rounded-full border-0 text-xs font-bold capitalize ${getStatusColor(order.orderStatus)}`}
                      >
                        {order.orderStatus}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
