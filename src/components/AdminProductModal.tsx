"use client";

import React, { useState } from "react";
import { Plus, Trash2, Upload, X } from "lucide-react";
import { Product, ProductSpec, ProductVariant } from "@/lib/types";

interface AdminProductModalProps {
  editingProduct: Product | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function AdminProductModal({
  editingProduct,
  onClose,
  onSaved,
}: AdminProductModalProps) {
  const [name, setName] = useState(editingProduct?.name || "");
  const [subtitle, setSubtitle] = useState(editingProduct?.subtitle || "");
  const [description, setDescription] = useState(editingProduct?.description || "");
  const [priceDollars, setPriceDollars] = useState(
    editingProduct ? String(editingProduct.priceCents / 100) : "120"
  );
  const [compareAtDollars, setCompareAtDollars] = useState(
    editingProduct?.compareAtCents ? String(editingProduct.compareAtCents / 100) : ""
  );
  const [category, setCategory] = useState(editingProduct?.category || "Enrichment");
  const [imageUrl, setImageUrl] = useState(
    editingProduct?.imageUrl || "/images/pawlo-pebble-ball.jpg"
  );
  const [stock, setStock] = useState(editingProduct ? String(editingProduct.stock) : "20");
  const [badge, setBadge] = useState(editingProduct?.badge || "");
  const [active, setActive] = useState(editingProduct ? editingProduct.active : true);
  const [featured, setFeatured] = useState(editingProduct ? editingProduct.featured : true);

  const [variants, setVariants] = useState<ProductVariant[]>(
    editingProduct?.variants?.length
      ? editingProduct.variants
      : [{ name: "Standard", colorHex: "#201F1D", sku: "KV-NEW-01", stock: 20 }]
  );

  const [specs, setSpecs] = useState<ProductSpec[]>(
    editingProduct?.specs?.length
      ? editingProduct.specs
      : [{ label: "Warranty", value: "2-Year KOVA Studio Warranty" }]
  );

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFormError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Upload failed");
      } else {
        setImageUrl(data.url);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");

    const priceCents = Math.round(parseFloat(priceDollars) * 100);
    const compareAtCents = compareAtDollars.trim()
      ? Math.round(parseFloat(compareAtDollars) * 100)
      : null;
    const stockInt = parseInt(stock, 10);

    if (Number.isNaN(priceCents) || priceCents <= 0) {
      setFormError("Please enter a valid positive price.");
      setSaving(false);
      return;
    }

    const cleanVariants = variants.filter((v) => v.name.trim() && v.sku.trim());
    const cleanSpecs = specs.filter((s) => s.label.trim() && s.value.trim());

    const payload = {
      name: name.trim(),
      subtitle: subtitle.trim(),
      description: description.trim(),
      priceCents,
      compareAtCents,
      category,
      imageUrl: imageUrl.trim(),
      stock: Number.isNaN(stockInt) ? 0 : stockInt,
      badge: badge.trim() || null,
      active,
      featured,
      variants: cleanVariants.length
        ? cleanVariants
        : [{ name: "Standard", colorHex: "#201F1D", sku: "KV-STD", stock: stockInt || 0 }],
      specs: cleanSpecs,
    };

    try {
      const url = editingProduct ? `/api/products/${editingProduct.id}` : "/api/products";
      const method = editingProduct ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Failed to save product.");
        setSaving(false);
        return;
      }
      await onSaved();
      onClose();
    } catch {
      setFormError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/45 backdrop-blur-[2px]">
      <div className="bg-canvas border border-line w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <h2 className="editorial-heading text-2xl text-ink">
            {editingProduct ? `Edit: ${editingProduct.name}` : "New Studio Product"}
          </h2>
          <button type="button" onClick={onClose} className="p-1 text-muted hover:text-ink">
            <X className="w-5 h-5" />
          </button>
        </div>

        {formError && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs">{formError}</div>
        )}

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-muted mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-line text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-muted mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-line text-sm"
              >
                <option value="Enrichment">Enrichment</option>
                <option value="Chew & Fetch">Chew &amp; Fetch</option>
                <option value="Cat Play">Cat Play</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-muted mb-1">Short Subtitle *</label>
            <input
              type="text"
              required
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-line text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-muted mb-1">Description *</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-line text-sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-muted mb-1">Price (USD) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={priceDollars}
                onChange={(e) => setPriceDollars(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-line text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-muted mb-1">Compare At ($)</label>
              <input
                type="number"
                step="0.01"
                value={compareAtDollars}
                onChange={(e) => setCompareAtDollars(e.target.value)}
                placeholder="Optional"
                className="w-full px-3 py-2 bg-white border border-line text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-muted mb-1">Total Stock *</label>
              <input
                type="number"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-line text-sm"
              />
            </div>
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <label className="block text-xs text-muted">Primary Image URL or Local Upload *</label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="flex-1 px-3 py-2 bg-white border border-line text-xs"
              />
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-ink text-xs uppercase tracking-wider cursor-pointer hover:bg-ink hover:text-canvas transition">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? "..." : "Upload"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/svg+xml"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Variants Editor */}
          <div className="space-y-2.5 pt-2 border-t border-line">
            <div className="flex items-center justify-between">
              <label className="text-xs uppercase tracking-[0.14em] text-muted font-medium">
                Finishes / Variants ({variants.length})
              </label>
              <button
                type="button"
                onClick={() =>
                  setVariants([
                    ...variants,
                    { name: "", colorHex: "#8C857B", sku: `KV-${Date.now().toString().slice(-4)}`, stock: 10 },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> Add Finish
              </button>
            </div>
            <div className="space-y-2">
              {variants.map((v, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="color"
                    value={v.colorHex}
                    onChange={(e) => {
                      const next = [...variants];
                      next[idx] = { ...v, colorHex: e.target.value };
                      setVariants(next);
                    }}
                    className="col-span-1 h-8 w-full border border-line bg-white cursor-pointer"
                  />
                  <input
                    type="text"
                    value={v.name}
                    placeholder="Finish name"
                    onChange={(e) => {
                      const next = [...variants];
                      next[idx] = { ...v, name: e.target.value };
                      setVariants(next);
                    }}
                    className="col-span-5 px-2.5 py-1.5 bg-white border border-line text-xs"
                  />
                  <input
                    type="text"
                    value={v.sku}
                    placeholder="SKU"
                    onChange={(e) => {
                      const next = [...variants];
                      next[idx] = { ...v, sku: e.target.value };
                      setVariants(next);
                    }}
                    className="col-span-3 px-2.5 py-1.5 bg-white border border-line text-xs font-mono"
                  />
                  <input
                    type="number"
                    value={v.stock}
                    onChange={(e) => {
                      const next = [...variants];
                      next[idx] = { ...v, stock: parseInt(e.target.value, 10) || 0 };
                      setVariants(next);
                    }}
                    className="col-span-2 px-2 py-1.5 bg-white border border-line text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setVariants(variants.filter((_, i) => i !== idx))}
                    className="col-span-1 text-muted hover:text-red-600 flex justify-center"
                    aria-label="Remove variant"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Technical Specs Editor */}
          <div className="space-y-2.5 pt-2 border-t border-line">
            <div className="flex items-center justify-between">
              <label className="text-xs uppercase tracking-[0.14em] text-muted font-medium">
                Specifications ({specs.length})
              </label>
              <button
                type="button"
                onClick={() => setSpecs([...specs, { label: "", value: "" }])}
                className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> Add Spec
              </button>
            </div>
            <div className="space-y-2">
              {specs.map((s, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={s.label}
                    placeholder="Label (e.g. Dimensions)"
                    onChange={(e) => {
                      const next = [...specs];
                      next[idx] = { ...s, label: e.target.value };
                      setSpecs(next);
                    }}
                    className="col-span-4 px-2.5 py-1.5 bg-white border border-line text-xs"
                  />
                  <input
                    type="text"
                    value={s.value}
                    placeholder="Value"
                    onChange={(e) => {
                      const next = [...specs];
                      next[idx] = { ...s, value: e.target.value };
                      setSpecs(next);
                    }}
                    className="col-span-7 px-2.5 py-1.5 bg-white border border-line text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setSpecs(specs.filter((_, i) => i !== idx))}
                    className="col-span-1 text-muted hover:text-red-600 flex justify-center"
                    aria-label="Remove spec"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 items-center pt-2 border-t border-line">
            <div>
              <label className="block text-xs text-muted mb-1">Editorial Badge</label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="e.g. New Release, Bestseller"
                className="w-full px-3 py-2 bg-white border border-line text-sm"
              />
            </div>
            <div className="flex items-center gap-5 pt-4 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                />
                Active on Store
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                Featured
              </label>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-line">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-line text-xs uppercase tracking-[0.14em] text-muted hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-ink text-canvas text-xs uppercase tracking-[0.14em] font-medium hover:bg-ink/90 disabled:opacity-50"
            >
              {saving ? "Saving..." : editingProduct ? "Save Changes" : "Publish Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
