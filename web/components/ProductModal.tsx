"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { formatCurrencyInput, parseCurrencyInput } from "@/lib/currency";
import { X, Loader, Upload, Image as ImageIcon } from "lucide-react";

interface Category {
  id: number;
  name: string;
}

interface Product {
  id?: number;
  category_id: number;
  name: string;
  sku: string;
  description: string;
  price: string | number;
  cost: string | number;
  stock: string | number;
  image?: File | null;
  image_path?: string | null;
}

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onSave: (product: Product) => Promise<void>;
}

export default function ProductModal({
  product,
  onClose,
  onSave,
}: ProductModalProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [formData, setFormData] = useState<Product>({
    category_id: 0,
    name: "",
    sku: "",
    description: "",
    price: 0,
    cost: 0,
    stock: 0,
    image: null,
    image_path: null,
  });

  useEffect(() => {
    fetchCategories();
    if (product) {
      // Ensure price and cost are stored as numbers
      const price =
        typeof product.price === "string"
          ? parseInt(product.price) || 0
          : product.price || 0;
      const cost =
        typeof product.cost === "string"
          ? parseInt(product.cost) || 0
          : product.cost || 0;
      const stock =
        typeof product.stock === "string"
          ? parseInt(product.stock) || 0
          : product.stock || 0;

      setFormData({
        id: product.id,
        category_id: product.category_id || 0,
        name: product.name || "",
        sku: product.sku || "",
        description: product.description || "",
        price: price,
        cost: cost,
        stock: stock,
        image: null,
        image_path: product.image_path || null,
      });
      if (product.image_path) {
        setImagePreview(
          `${process.env.NEXT_PUBLIC_APP_URL}/storage/${product.image_path}`,
        );
      }
    } else {
      setFormData({
        category_id: 0,
        name: "",
        sku: "",
        description: "",
        price: 0,
        cost: 0,
        stock: 0,
        image: null,
        image_path: null,
      });
      setImagePreview(null);
    }
  }, [product]);

  const fetchCategories = async () => {
    try {
      const response = await api.get("/categories");
      setCategories(response.data.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSave(formData);
    } catch (error) {
      console.error("Error saving product:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    // Handle currency fields (price, cost) - parse string to number
    if (name === "price" || name === "cost") {
      // Remove dots and parse to number
      const numValue = value ? parseInt(value.replace(/\./g, "")) : 0;
      setFormData((prev) => ({
        ...prev,
        [name]: numValue,
      }));
    } else if (name === "stock") {
      setFormData((prev) => ({
        ...prev,
        [name]: value ? parseInt(value) : 0,
      }));
    } else if (name === "category_id") {
      setFormData((prev) => ({
        ...prev,
        [name]: parseInt(value),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value || "",
      }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setFormData((prev) => ({
        ...prev,
        image: file,
      }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 modal-overlay flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white/95 backdrop-blur-sm rounded-t-2xl">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {product ? "Edit Product" : "Add Product"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {product ? "Update product information" : "Fill in the product details"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Category *
              </label>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-slate-900 bg-white transition-all"
                required
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Product Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-slate-900 placeholder:text-slate-400 bg-white transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                SKU *
              </label>
              <input
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-slate-900 placeholder:text-slate-400 bg-white transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Price *
              </label>
              <input
                type="text"
                name="price"
                value={
                  formData.price ? formatCurrencyInput(formData.price) : ""
                }
                onChange={handleInputChange}
                placeholder="Contoh: 50.000"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-slate-900 placeholder:text-slate-400 bg-white transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Cost Price
              </label>
              <input
                type="text"
                name="cost"
                value={formData.cost ? formatCurrencyInput(formData.cost) : ""}
                onChange={handleInputChange}
                placeholder="Contoh: 30.000"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-slate-900 placeholder:text-slate-400 bg-white transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Stock *
              </label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-slate-900 placeholder:text-slate-400 bg-white transition-all"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Product Image
              </label>
              <div className="flex items-start gap-4">
                <label className="flex-1 cursor-pointer">
                  <div className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-slate-200 rounded-xl hover:border-indigo-400 hover:bg-indigo-50/50 transition-all text-sm text-slate-500">
                    <Upload size={16} />
                    <span>Choose file or drag & drop</span>
                  </div>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                </label>
                {imagePreview && (
                  <div className="flex-shrink-0">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="h-20 w-20 rounded-xl border border-slate-200 object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-slate-900 placeholder:text-slate-400 bg-white transition-all resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-medium rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-indigo-600/20"
            >
              {loading && <Loader size={16} className="animate-spin" />}
              <span>{loading ? "Saving..." : "Save Product"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
