"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  Store,
  Package,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Wallet,
  ArrowRight,
  Calendar,
} from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { API_URL } from "@/lib/api";

type AdminStats = {
  totalCustomers: number;
  totalManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
};

type Order = {
  _id: string;
  orderNumber: string;
  customerName: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
};

const EMPTY_STATS: AdminStats = {
  totalCustomers: 0,
  totalManagers: 0,
  totalStores: 0,
  totalProducts: 0,
  totalOrders: 0,
  pendingOrders: 0,
  deliveredOrders: 0,
  totalRevenue: 0,
};

export default function AdminDashboardPage() {
  const [statsData, setStatsData] = useState<AdminStats>(EMPTY_STATS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/admin/stats`).then((res) => res.json()),
      fetch(`${API_URL}/orders`).then((res) => res.json()),
    ])
      .then(([statsRes, ordersRes]) => {
        if (statsRes && typeof statsRes.totalProducts === "number") {
          setStatsData(statsRes);
        }
        setOrders(Array.isArray(ordersRes) ? ordersRes : []);
      })
      .catch(() => {
        setStatsData(EMPTY_STATS);
        setOrders([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const cancelledCount = orders.filter((o) =>
    ["cancelled", "cancel"].includes(o.orderStatus.toLowerCase())
  ).length;
  const processingCount = Math.max(
    0,
    statsData.totalOrders -
      statsData.pendingOrders -
      statsData.deliveredOrders -
      cancelledCount
  );

  const chartData = [
    { name: "Pending", value: statsData.pendingOrders, color: "#F59E0B" },
    { name: "Delivered", value: statsData.deliveredOrders, color: "#2FA84F" },
    { name: "Processing", value: processingCount, color: "#3B82F6" },
    { name: "Cancelled", value: cancelledCount, color: "#EF4444" },
  ].filter((item) => item.value > 0);

  const recentOrders = orders.slice(0, 5);

  const stats = [
    {
      label: "Total Customers",
      value: statsData.totalCustomers,
      icon: Users,
    },
    {
      label: "Store Managers",
      value: statsData.totalManagers,
      icon: UserCheck,
    },
    { label: "Total Stores", value: statsData.totalStores, icon: Store },
    { label: "Total Products", value: statsData.totalProducts, icon: Package },
    { label: "Total Orders", value: statsData.totalOrders, icon: ShoppingBag },
    { label: "Pending Orders", value: statsData.pendingOrders, icon: Clock },
    {
      label: "Delivered Orders",
      value: statsData.deliveredOrders,
      icon: CheckCircle2,
    },
    {
      label: "Total Revenue",
      value: `৳${statsData.totalRevenue.toLocaleString()}`,
      icon: Wallet,
    },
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
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
          ADMIN OVERVIEW
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Platform Control Center
        </h1>
        <p className="mt-1 text-sm text-[#003B2F]/65">
          Live platform analytics powered by MongoDB Aggregation.
        </p>
      </div>

      {/* 8 KPI Cards */}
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
                No order data available yet.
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
                href="/dashboard/admin/transactions"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#2FA84F] hover:underline"
              >
                Transactions <ArrowRight className="h-3.5 w-3.5" />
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
                No orders placed yet.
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
                      <p className="mt-0.5 flex items-center gap-2 text-xs text-[#003B2F]/60">
                        <span>{order.customerName}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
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
