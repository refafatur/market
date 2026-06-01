"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { formatRupiah } from "@/lib/currency";
import { Plus, Edit, Trash2, Search, AlertCircle, Package } from "lucide-react";
import ProductModal from "@/components/ProductModal";
import { useAuthStore } from "@/lib/auth-store";

interface Product {
  id: number;
  name: string;
  sku: string;
  description?: string;
  price: number;
  cost?: number;
  stock: number;
  category_id: number;
  image_path?: string;
  image?: File | null;
  barcode?: string;
  barcode_image_path?: string;
}

export default function ProductsPage() {
  const { user } = useAuthStore();
  const isWarehouse = user?.role === "warehouse";
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [error, setError] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await api.get("/products", {
        params: { search: searchTerm },
      });
      setProducts(response.data.data.data || response.data.data);
    } catch (error) {
      console.error("Error fetching products:", error);
      setError("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeleteLoading(true);
    try {
      await api.delete(`/products/${id}`);
      setProducts(products.filter((p) => p.id !== id));
      setDeleteConfirmId(null);
    } catch (error) {
      setError("Failed to delete product");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleSave = async (product: any) => {
    try {
      const formData = new FormData();

      // Define which fields to send
      const fieldsToSend = [
        "category_id",
        "name",
        "sku",
        "description",
        "price",
        "cost",
        "stock",
        "image",
      ];

      fieldsToSend.forEach((key) => {
        if (key === "image") {
          // Only add image if it exists (new file selected)
          if (product[key]) {
            formData.append(key, product[key]);
          }
        } else if (product[key] !== undefined && product[key] !== null) {
          formData.append(key, String(product[key]));
        }
      });

      if (editingProduct) {
        // Laravel form method spoofing for PUT
        formData.append("_method", "PUT");
        await api.post(`/products/${editingProduct.id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await api.post("/products", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      await fetchProducts();
      setShowModal(false);
      setEditingProduct(null);
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to save product");
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Products</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage your product inventory</p>
        </div>
        {isWarehouse && (
          <button
            onClick={() => {
              setEditingProduct(null);
              setShowModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-indigo-600/20"
          >
            <Plus size={16} />
            <span>Add Product</span>
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2.5 text-rose-700 text-sm font-medium animate-fade-in">
          <AlertCircle size={16} className="flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              fetchProducts();
            }}
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-slate-900 placeholder:text-slate-400 bg-white transition-all"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">
            <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-sm">Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Package size={20} className="text-slate-400" />
            </div>
            <p className="text-sm text-slate-500">No products found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Image
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    SKU
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Barcode
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Stock
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-3.5">
                      {product.image_path ? (
                        <img
                          src={`${process.env.NEXT_PUBLIC_APP_URL}/storage/${product.image_path}`}
                          alt={product.name}
                          className="h-10 w-10 rounded-lg object-cover border border-slate-200"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center border border-slate-200">
                          <Package size={14} className="text-slate-400" />
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-sm font-medium text-slate-900">
                      {product.name}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-500 font-mono text-xs">
                      {product.sku}
                    </td>
                    <td className="px-5 py-3.5 text-sm">
                      {product.barcode_image_path ? (
                        <img
                          src={`${process.env.NEXT_PUBLIC_APP_URL}/storage/${product.barcode_image_path}`}
                          alt="Barcode"
                          className="h-10 w-auto"
                          title={product.barcode}
                        />
                      ) : (
                        <span className="text-slate-400 text-xs">
                          No barcode
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-sm font-semibold text-slate-900">
                      {formatRupiah(product.price)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          product.stock > 10
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : product.stock > 0
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}
                      >
                        {product.stock} units
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-sm">
                      {isWarehouse && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditingProduct(product);
                              setShowModal(true);
                            }}
                            className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                          >
                            <Edit size={15} />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(product.id)}
                            className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <ProductModal
          product={editingProduct as any}
          onClose={() => {
            setShowModal(false);
            setEditingProduct(null);
          }}
          onSave={handleSave}
        />
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 modal-overlay flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full border border-slate-100">
            <div className="p-6">
              <div className="w-12 h-12 bg-rose-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Trash2 size={20} className="text-rose-600" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 text-center mb-2">
                Delete Product
              </h2>
              <p className="text-sm text-slate-500 text-center mb-6">
                Are you sure you want to delete this product? This action cannot
                be undone.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  disabled={deleteLoading}
                  className="flex-1 px-4 py-2.5 text-sm font-medium rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() =>
                    deleteConfirmId && handleDelete(deleteConfirmId)
                  }
                  disabled={deleteLoading}
                  className="flex-1 px-4 py-2.5 text-sm font-medium bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-rose-600/20"
                >
                  {deleteLoading ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
