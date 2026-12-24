"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ClipboardList,
  Calendar,
  User,
  Phone,
  MapPin,
  CreditCard,
  Eye,
  X,
  PackageCheck,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { tokenAccessClient } from "@/lib/token-access-client";

type OrderItem = {
  productId?: string;
  name: string;
  image?: string;
  price: number;
  quantity: number;
  unit?: string;
  storeName?: string;
  managerEmail?: string;
};

type Order = {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  contactNumber: string;
  deliveryAddress: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  transactionId?: string | null;
  orderStatus: string;
  createdAt: string;
};

const ORDER_STATUSES = [
  "pending",
  "confirm",
  "Processing",
  "Ready for Delivery",
  "Out for Delivery",
  "Delivered",
  "cancelled",
];

const FILTER_TABS = ["All", ...ORDER_STATUSES];

export default function ManagerOrdersPage() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const email = session?.user?.email;
    if (!email) return;

    tokenAccessClient()
      .then((jwtToken) =>
        fetch(`${API_URL}/orders?managerEmail=${encodeURIComponent(email)}`, {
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

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const jwtToken = await tokenAccessClient();
      const res = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({ orderStatus: newStatus }),
      });

      if (!res.ok) {
        throw new Error("Failed to update order status");
      }

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId ? { ...order, orderStatus: newStatus } : order
        )
      );
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder({ ...selectedOrder, orderStatus: newStatus });
      }
      toast.success(`Order status updated to "${newStatus}".`);
    } catch {
      toast.error("Could not update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
    if (s === "delivered" || s === "completed") {
      return "bg-emerald-100 text-emerald-800";
    }
    if (s === "cancelled" || s === "cancel") {
      return "bg-red-100 text-red-700";
    }
    if (s === "pending") {
      return "bg-amber-100 text-amber-800";
    }
    if (s === "confirm") {
      return "bg-sky-100 text-sky-800";
    }
    return "bg-blue-100 text-blue-800";
  };

  const filteredOrders =
    filter === "All"
      ? orders
      : orders.filter(
          (o) => o.orderStatus.toLowerCase() === filter.toLowerCase()
        );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
          STORE MANAGER
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Manage Orders
        </h1>
        <p className="mt-1 text-sm text-[#003B2F]/65">
          View incoming customer orders for your store and update delivery
          status.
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
              onClick={() => setFilter(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize transition ${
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

      {/* Orders List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-36 animate-pulse rounded-3xl bg-[#003B2F]/10"
            />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF7F0] text-[#003B2F]/40">
              <ClipboardList className="h-7 w-7" />
            </span>
            <h2 className="mt-4 text-lg font-extrabold">No orders found</h2>
            <p className="mt-1 text-sm text-[#003B2F]/60">
              {filter === "All"
                ? "Incoming orders for your store will appear here."
                : `No orders currently have status "${filter}".`}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <Card
              key={order._id}
              className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm"
            >
              <CardContent className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#003B2F]/10 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-mono text-base font-extrabold">
                        {order.orderNumber}
                      </p>
                      <Badge
                        className={`rounded-full border-0 text-xs font-bold capitalize ${getStatusColor(order.orderStatus)}`}
                      >
                        {order.orderStatus}
                      </Badge>
                      <Badge
                        className={`rounded-full border-0 text-xs font-bold ${
                          order.paymentStatus === "Paid"
                            ? "bg-[#A6E22E] text-[#003B2F]"
                            : "bg-[#FAF7F0] text-[#003B2F]/75"
                        }`}
                      >
                        {order.paymentStatus}
                      </Badge>
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#003B2F]/65">
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5" />
                        {order.customerName}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CreditCard className="h-3.5 w-3.5" />
                        {order.paymentMethod}
                      </span>
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#003B2F]/55">
                      Total Amount
                    </p>
                    <p className="text-2xl font-black text-[#003B2F]">
                      ৳{order.totalAmount}
                    </p>
                  </div>
                </div>

                {/* Items */}
                <div className="mt-4 space-y-2">
                  {order.items?.map((item, idx) => (
                    <div
                      key={`${order._id}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF7F0] px-4 py-2.5 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        {item.image && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-9 w-9 rounded-xl object-cover"
                          />
                        )}
                        <span className="font-bold">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="rounded-full bg-white px-3 py-0.5 text-xs font-bold text-[#003B2F]/80">
                          Quantity: {item.quantity}
                        </span>
                        <span className="font-extrabold text-[#2FA84F]">
                          ৳{item.price * item.quantity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={`status-${order._id}`}
                      className="text-xs font-bold text-[#003B2F]/70"
                    >
                      Update Status:
                    </label>
                    <select
                      id={`status-${order._id}`}
                      value={order.orderStatus}
                      disabled={updatingId === order._id}
                      onChange={(e) =>
                        handleStatusChange(order._id, e.target.value)
                      }
                      className="h-9 cursor-pointer rounded-full border border-[#003B2F]/20 bg-[#FAF7F0] px-3 text-xs font-bold text-[#003B2F] outline-none focus:border-[#2FA84F] disabled:opacity-50"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedOrder(order)}
                    className="rounded-full border-[#003B2F]/20 font-bold text-[#003B2F] hover:border-[#2FA84F]"
                  >
                    <Eye className="mr-1.5 h-3.5 w-3.5" />
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 text-[#003B2F] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#003B2F]/10 pb-4">
              <div className="flex items-center gap-2">
                <PackageCheck className="h-5 w-5 text-[#2FA84F]" />
                <h2 className="text-lg font-extrabold">
                  Order {selectedOrder.orderNumber}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close modal"
                className="rounded-full p-1.5 text-[#003B2F]/60 hover:bg-[#FAF7F0] hover:text-[#003B2F]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-2xl bg-[#FAF7F0] p-4 space-y-2">
                <p className="flex items-center gap-2 font-semibold">
                  <User className="h-4 w-4 text-[#2FA84F]" />
                  {selectedOrder.customerName} ({selectedOrder.customerEmail})
                </p>
                <p className="flex items-center gap-2 font-semibold">
                  <Phone className="h-4 w-4 text-[#2FA84F]" />
                  {selectedOrder.contactNumber || "N/A"}
                </p>
                <p className="flex items-start gap-2 font-semibold">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2FA84F]" />
                  {selectedOrder.deliveryAddress || "N/A"}
                </p>
                <p className="flex items-center gap-2 text-xs text-[#003B2F]/70">
                  <Calendar className="h-3.5 w-3.5" />
                  Placed on{" "}
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="space-y-2 rounded-2xl border border-[#003B2F]/10 p-4">
                <div className="flex justify-between">
                  <span className="text-[#003B2F]/65">Payment Method</span>
                  <span className="font-bold">
                    {selectedOrder.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#003B2F]/65">Payment Status</span>
                  <span className="font-bold">
                    {selectedOrder.paymentStatus}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#003B2F]/65">Order Status</span>
                  <span className="font-bold capitalize">
                    {selectedOrder.orderStatus}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#003B2F]/10 pt-2 text-base">
                  <span className="font-bold">Total</span>
                  <span className="font-black text-[#2FA84F]">
                    ৳{selectedOrder.totalAmount}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <Button
                onClick={() => setSelectedOrder(null)}
                className="rounded-full bg-[#003B2F] px-6 font-bold text-white hover:bg-[#00503f]"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
