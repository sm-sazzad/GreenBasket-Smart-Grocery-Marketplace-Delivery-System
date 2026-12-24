"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  PlusCircle,
  Pencil,
  Trash2,
  PackageOpen,
  X,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useSession } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { tokenAccessClient } from "@/lib/token-access-client";

type Product = {
  _id: string;
  name: string;
  category: string;
  storeName: string;
  description: string;
  price: number;
  discountPrice?: number | null;
  unit: string;
  stock: number;
  featured?: boolean;
  image: string;
};

type Category = {
  _id: string;
  name: string;
  slug: string;
};

export default function MyStorePage() {
  const { data: session } = useSession();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  // Load categories dynamically from MongoDB
  useEffect(() => {
    fetch(`${API_URL}/categories`)
      .then((res) => res.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const email = session?.user?.email;
    if (!email) return;

    fetch(
      `${API_URL}/products?managerEmail=${encodeURIComponent(email)}&limit=100`
    )
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .catch(() => toast.error("Failed to load your store products."))
      .finally(() => setLoading(false));
  }, [session?.user?.email, refreshKey]);

  const fetchProducts = () => setRefreshKey((k) => k + 1);

  const handleDelete = (id: string, name: string) => {
    setDeleteTarget({ id, name });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    try {
      const jwtToken = await tokenAccessClient();
      const res = await fetch(`${API_URL}/products/${deleteTarget.id}`, {
        method: "DELETE",
        headers: {
          authorization: `Bearer ${jwtToken}`,
        },
      });
      if (!res.ok) throw new Error("Delete failed");

      toast.success(`"${deleteTarget.name}" deleted.`);
      setDeleteTarget(null);
      fetchProducts();
    } catch {
      toast.error("Failed to delete product.");
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    const priceNum = Number(editing.price);
    const discountNum = editing.discountPrice
      ? Number(editing.discountPrice)
      : null;
    const discountPercent =
      discountNum && discountNum > 0 && discountNum < priceNum
        ? Math.round(((priceNum - discountNum) / priceNum) * 100)
        : 0;

    setSaving(true);
    try {
      const jwtToken = await tokenAccessClient();
      const res = await fetch(`${API_URL}/products/${editing._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          name: editing.name,
          category: editing.category,
          storeName: editing.storeName,
          description: editing.description,
          price: priceNum,
          discountPrice: discountNum,
          discountPercent,
          unit: editing.unit,
          stock: Number(editing.stock),
          featured: Boolean(editing.featured),
        }),
      });

      if (!res.ok) throw new Error("Update failed");

      toast.success("Product updated successfully!");
      setEditing(null);
      fetchProducts();
    } catch {
      toast.error("Failed to update product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
            MY STORE
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Manage Products ({products.length})
          </h1>
          <p className="mt-1 text-sm text-[#003B2F]/65">
            Edit prices, update stock, or remove products from your store.
          </p>
        </div>

        <Button
          nativeButton={false}
          className="w-fit rounded-full bg-[#A6E22E] px-6 font-bold text-[#003B2F] hover:bg-[#95cf24]"
          render={<Link href="/dashboard/manager/add-product" />}
        >
          <PlusCircle className="mr-1.5 h-4 w-4" />
          Add Product
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-3xl bg-[#003B2F]/10"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <Card className="rounded-3xl border-[#003B2F]/10 bg-white">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF7F0] text-[#003B2F]/50">
              <PackageOpen className="h-7 w-7" />
            </span>
            <h3 className="mt-4 text-lg font-bold">No products yet</h3>
            <p className="mt-1 max-w-sm text-sm text-[#003B2F]/60">
              Start adding fresh grocery items so customers can discover your
              store.
            </p>
            <Button
              nativeButton={false}
              className="mt-5 rounded-full bg-[#A6E22E] px-6 font-bold text-[#003B2F] hover:bg-[#95cf24]"
              render={<Link href="/dashboard/manager/add-product" />}
            >
              Add Your First Product
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => {
            const stockBadge =
              product.stock <= 0
                ? "bg-red-100 text-red-700"
                : product.stock <= 10
                  ? "bg-amber-100 text-amber-800"
                  : "bg-[#A6E22E]/25 text-[#003B2F]";

            const stockLabel =
              product.stock <= 0
                ? "Out of Stock"
                : product.stock <= 10
                  ? `Low Stock (${product.stock})`
                  : `In Stock (${product.stock})`;

            return (
              <Card
                key={product._id}
                className="flex flex-col gap-0 overflow-hidden rounded-3xl border-[#003B2F]/10 bg-white py-0 shadow-sm"
              >
                <div className="relative h-44 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                  <Badge
                    className={`absolute right-3 top-3 border-0 font-bold ${stockBadge}`}
                  >
                    {stockLabel}
                  </Badge>
                </div>

                <CardContent className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#2FA84F]">
                      {product.category}
                    </p>
                    <h3 className="mt-1 truncate text-lg font-bold">
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#003B2F]/60">
                      {product.storeName} · {product.unit}
                    </p>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-xl font-extrabold text-[#003B2F]">
                        ৳{product.discountPrice ?? product.price}
                      </span>
                      {product.discountPrice && (
                        <span className="text-xs text-[#003B2F]/45 line-through">
                          ৳{product.price}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditing(product)}
                      className="rounded-full border-[#003B2F]/20 font-bold text-[#003B2F] hover:bg-[#FAF7F0]"
                    >
                      <Pencil className="mr-1.5 h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(product._id, product.name)}
                      className="rounded-full border-red-200 font-bold text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Edit Product Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-extrabold">Edit Product</h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close modal"
                className="rounded-full p-1.5 text-[#003B2F]/60 hover:bg-[#FAF7F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/70">
                  Name
                </label>
                <Input
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                  className="h-10 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/70">
                    Category
                  </label>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value })
                    }
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/70">
                    Unit
                  </label>
                  <Input
                    value={editing.unit}
                    onChange={(e) =>
                      setEditing({ ...editing, unit: e.target.value })
                    }
                    className="h-10 rounded-xl"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/70">
                    Price (৳)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={editing.price}
                    onChange={(e) =>
                      setEditing({ ...editing, price: Number(e.target.value) })
                    }
                    className="h-10 rounded-xl"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/70">
                    Discount (৳)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={editing.discountPrice ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        discountPrice: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                    className="h-10 rounded-xl"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/70">
                    Stock
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={editing.stock}
                    onChange={(e) =>
                      setEditing({ ...editing, stock: Number(e.target.value) })
                    }
                    className="h-10 rounded-xl"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#003B2F]/70">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-input bg-background p-3 text-sm"
                  required
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(editing.featured)}
                  onChange={(e) =>
                    setEditing({ ...editing, featured: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#003B2F]"
                />
                Featured Product
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(null)}
                  className="rounded-full"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-[#A6E22E] font-bold text-[#003B2F] hover:bg-[#95cf24]"
                >
                  {saving ? (
                    <>
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-6 text-[#003B2F] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                <Trash2 className="h-5 w-5" />
              </span>
              <h2 className="text-lg font-extrabold">Delete Product?</h2>
            </div>
            <p className="mt-3 text-sm text-[#003B2F]/70">
              Are you sure you want to delete{" "}
              <span className="font-bold">{deleteTarget.name}</span>? This
              action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-full border-[#003B2F]/20 px-5 font-bold"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmDelete}
                disabled={deleting}
                className="rounded-full bg-red-600 px-5 font-bold text-white hover:bg-red-700"
              >
                {deleting ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
