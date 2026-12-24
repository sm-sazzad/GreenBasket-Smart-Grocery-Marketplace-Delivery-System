"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  PackageOpen,
  Store,
  Calendar,
  XCircle,
  ArrowRight,
  Eye,
  X,
  MapPin,
  Phone,
  User,
  CreditCard,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { tokenAccessClient } from "@/lib/token-access-client";

type OrderItem = {
  productId: string;
  name: string;
  storeName: string;
  quantity: number;
  price: number;
  unit?: string;
  image?: string;
};

type Order = {
  _id: string;
  orderNumber: string;
  customerName?: string;
  customerEmail?: string;
  contactNumber?: string;
  deliveryAddress?: string;
  items: OrderItem[];
  subtotal?: number;
  deliveryCharge?: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  transactionId?: string | null;
  orderStatus: string;
  createdAt: string;
};

export default function MyOrdersPage() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  // Modal states (no browser window.confirm alert!)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [cancelling, setCancelling] = useState(false);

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
  }, [session?.user?.email, refreshKey]);

  const confirmCancelOrder = async () => {
    if (!cancelTarget) return;

    setCancelling(true);
    try {
      const jwtToken = await tokenAccessClient();
      const res = await fetch(`${API_URL}/orders/${cancelTarget._id}/cancel`, {
        method: "PATCH",
        headers: {
          authorization: `Bearer ${jwtToken}`,
        },
      });
      if (!res.ok) throw new Error("Cancel failed");

      toast.success(`Order ${cancelTarget.orderNumber} cancelled.`);
      setCancelTarget(null);
      setRefreshKey((k) => k + 1);
    } catch {
      toast.error("Failed to cancel order.");
    } finally {
      setCancelling(false);
    }
  };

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
          ORDER HISTORY
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          My Orders ({orders.length})
        </h1>
        <p className="mt-1 text-sm text-[#003B2F]/65">
          Track your active deliveries and view full order details.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-36 animate-pulse rounded-3xl bg-[#003B2F]/10"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FAF7F0] text-[#003B2F]/45">
              <PackageOpen className="h-8 w-8" />
            </span>
            <h2 className="mt-4 text-xl font-bold">No orders placed yet</h2>
            <p className="mt-1 max-w-sm text-sm text-[#003B2F]/60">
              Start shopping fresh groceries and your orders will appear right
              here.
            </p>
            <Button
              nativeButton={false}
              className="mt-6 rounded-full bg-[#A6E22E] px-7 font-bold text-[#003B2F] hover:bg-[#95cf24]"
              render={<Link href="/shop" />}
            >
              Browse Shop
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const storeNames = Array.from(
              new Set((order.items || []).map((i) => i.storeName))
            ).join(", ");
            const canCancel = order.orderStatus.toLowerCase() === "pending";

            return (
              <Card
                key={order._id}
                className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm"
              >
                <CardContent className="p-5 sm:p-6">
                  {/* Top Row */}
                  <div className="flex flex-col justify-between gap-4 border-b border-[#003B2F]/10 pb-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="font-mono text-sm font-extrabold text-[#003B2F]">
                        {order.orderNumber}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#003B2F]/60">
                        <span className="inline-flex items-center gap-1">
                          <Store className="h-3.5 w-3.5 text-[#2FA84F]" />
                          {storeNames || "GreenBasket Store"}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(order.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        className={`rounded-full border-0 font-bold ${
                          order.paymentStatus === "Paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {order.paymentStatus}
                      </Badge>
                      <Badge
                        className={`rounded-full border-0 font-bold capitalize ${getStatusColor(order.orderStatus)}`}
                      >
                        {order.orderStatus}
                      </Badge>
                    </div>
                  </div>

                  {/* Items List with separate Quantity column */}
                  <div className="mt-4 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                    <div className="flex-1 space-y-2">
                      {(order.items || []).map((item, idx) => (
                        <div
                          key={`${item.productId}-${idx}`}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF7F0]/70 px-3.5 py-2 text-sm"
                        >
                          <span className="font-semibold text-[#003B2F]">
                            {item.name}
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#003B2F] ring-1 ring-[#003B2F]/10">
                              Quantity: {item.quantity}
                            </span>
                            <span className="w-16 text-right font-extrabold text-[#2FA84F]">
                              ৳{item.price * item.quantity}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Total + Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-4 lg:flex-col lg:items-end lg:justify-center">
                      <div className="text-left lg:text-right">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#003B2F]/50">
                          Total Payable
                        </p>
                        <p className="text-2xl font-black text-[#003B2F]">
                          ৳{order.totalAmount}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          onClick={() => setSelectedOrder(order)}
                          className="h-10 rounded-full border-[#003B2F]/20 px-4 text-xs font-bold text-[#003B2F] hover:bg-[#FAF7F0]"
                        >
                          <Eye className="mr-1.5 h-3.5 w-3.5" />
                          Order Details
                        </Button>

                        {canCancel && (
                          <Button
                            variant="outline"
                            onClick={() => setCancelTarget(order)}
                            className="h-10 rounded-full border-red-200 px-4 text-xs font-bold text-red-600 hover:bg-red-50 hover:text-red-700"
                          >
                            <XCircle className="mr-1.5 h-3.5 w-3.5" />
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Custom Cancel Confirmation Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
              <AlertTriangle className="h-7 w-7" />
            </span>
            <h2 className="mt-4 text-xl font-extrabold">Cancel This Order?</h2>
            <p className="mt-2 text-sm text-[#003B2F]/65">
              Are you sure you want to cancel order{" "}
              <span className="font-mono font-bold text-[#003B2F]">
                {cancelTarget.orderNumber}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                disabled={cancelling}
                onClick={() => setCancelTarget(null)}
                className="h-11 rounded-full border-[#003B2F]/20 font-bold"
              >
                Keep Order
              </Button>
              <Button
                disabled={cancelling}
                onClick={confirmCancelOrder}
                className="h-11 rounded-full bg-red-600 font-bold text-white hover:bg-red-700"
              >
                {cancelling ? (
                  <>
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  "Yes, Cancel"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-[#003B2F]/10 pb-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#2FA84F]">
                  ORDER DETAILS
                </p>
                <h2 className="mt-1 font-mono text-lg font-extrabold">
                  {selectedOrder.orderNumber}
                </h2>
                <p className="mt-0.5 text-xs text-[#003B2F]/60">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close modal"
                className="rounded-full p-1.5 text-[#003B2F]/60 hover:bg-[#FAF7F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Delivery & Payment Info */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#FAF7F0] p-4 text-sm">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#2FA84F]">
                  Delivery Information
                </p>
                <p className="flex items-center gap-2 font-bold">
                  <User className="h-3.5 w-3.5 text-[#003B2F]/50" />
                  {selectedOrder.customerName || "Customer"}
                </p>
                <p className="mt-1 flex items-center gap-2 text-xs text-[#003B2F]/75">
                  <Phone className="h-3.5 w-3.5 text-[#003B2F]/50" />
                  {selectedOrder.contactNumber || "Not provided"}
                </p>
                <p className="mt-1 flex items-start gap-2 text-xs text-[#003B2F]/75">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#003B2F]/50" />
                  {selectedOrder.deliveryAddress || "Not provided"}
                </p>
              </div>

              <div className="rounded-2xl bg-[#FAF7F0] p-4 text-sm">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#2FA84F]">
                  Payment & Status
                </p>
                <p className="flex items-center gap-2 font-bold">
                  <CreditCard className="h-3.5 w-3.5 text-[#003B2F]/50" />
                  {selectedOrder.paymentMethod}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge
                    className={`rounded-full border-0 text-xs font-bold ${
                      selectedOrder.paymentStatus === "Paid"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {selectedOrder.paymentStatus}
                  </Badge>
                  <Badge
                    className={`rounded-full border-0 text-xs font-bold capitalize ${getStatusColor(selectedOrder.orderStatus)}`}
                  >
                    {selectedOrder.orderStatus}
                  </Badge>
                </div>
                {selectedOrder.transactionId && (
                  <p className="mt-2 truncate font-mono text-[11px] text-[#003B2F]/60">
                    TXN: {selectedOrder.transactionId}
                  </p>
                )}
              </div>
            </div>

            {/* Ordered Items */}
            <div className="mt-5">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#003B2F]/60">
                Ordered Items
              </p>
              <div className="space-y-2.5">
                {(selectedOrder.items || []).map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#003B2F]/10 p-3 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {item.image && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-12 w-12 shrink-0 rounded-xl object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-bold">{item.name}</p>
                        <p className="text-xs text-[#003B2F]/60">
                          {item.storeName} · ৳{item.price} each
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs font-bold text-[#003B2F]/70">
                        Qty: {item.quantity}
                      </p>
                      <p className="font-extrabold text-[#2FA84F]">
                        ৳{item.price * item.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="mt-5 space-y-1.5 border-t border-[#003B2F]/10 pt-4 text-sm">
              {selectedOrder.subtotal !== undefined && (
                <div className="flex justify-between text-[#003B2F]/70">
                  <span>Subtotal</span>
                  <span className="font-semibold">
                    ৳{selectedOrder.subtotal}
                  </span>
                </div>
              )}
              {selectedOrder.deliveryCharge !== undefined && (
                <div className="flex justify-between text-[#003B2F]/70">
                  <span>Delivery Charge</span>
                  <span className="font-semibold text-[#2FA84F]">
                    {selectedOrder.deliveryCharge === 0
                      ? "FREE"
                      : `৳${selectedOrder.deliveryCharge}`}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-2 text-base font-extrabold">
                <span>Total Amount</span>
                <span>৳{selectedOrder.totalAmount}</span>
              </div>
            </div>

            <Button
              onClick={() => setSelectedOrder(null)}
              className="mt-6 h-11 w-full rounded-full bg-[#003B2F] font-bold text-[#A6E22E] hover:bg-[#00503f]"
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
