import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { FiEdit2, FiPlus, FiStar, FiTrash2 } from "react-icons/fi";

import api from "../../Services/api";
import { apiError, formatPrice } from "../../utils/format";
import { AdminHeader, EmptyRow, Modal, Pager, Panel, SearchInput, Table } from "../AdminUI";

const PAGE_SIZE = 10;
const EMPTY = { name: "", imageUrl: "", description: "", price: "", stock: "", categoryId: "", isFeatured: false };

const stockTone = (n) => (n <= 0 ? "text-red-600" : n <= 10 ? "text-amber-700" : "text-neutral-700");

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, product = edit
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  const loadProducts = async () => {
    try {
      const res = await api.get("/admin/products");
      setProducts(res.data.data || []);
    } catch (err) {
      toast.error(apiError(err, "Couldn't load products"));
    }
  };

  useEffect(() => {
    Promise.all([
      loadProducts(),
      api
        .get("/admin/categories")
        .then((res) => setCategories(res.data.data || []))
        .catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter(
      (p) => (!q || p.name.toLowerCase().includes(q)) && (!category || p.categoryId === category || p.categoryName === category)
    );
  }, [products, search, category]);
  const rows = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const open = (product) => {
    setEditing(product || {});
    setForm(
      product
        ? {
            name: product.name,
            imageUrl: product.imageUrl || "",
            description: product.description || "",
            price: product.price,
            stock: product.stock,
            categoryId: product.categoryId,
            isFeatured: !!product.isFeatured,
          }
        : EMPTY
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
      if (editing?.id) await api.put(`/admin/products/${editing.id}`, payload);
      else await api.post("/admin/products", payload);
      toast.success(editing?.id ? "Product updated" : "Product added");
      await loadProducts();
      setEditing(null);
    } catch (err) {
      toast.error(apiError(err, "Couldn't save the product"));
    } finally {
      setSaving(false);
    }
  };

  const toggleFeatured = async (product) => {
    try {
      await api.put(`/admin/products/${product.id}/featured?isFeatured=${!product.isFeatured}`);
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, isFeatured: !p.isFeatured } : p)));
    } catch (err) {
      toast.error(apiError(err, "Failed to update"));
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? You can restore it from Deleted products.`)) return;
    try {
      await api.delete(`/admin/products/${product.id}`);
      toast.success("Product deleted");
      await loadProducts();
    } catch (err) {
      toast.error(apiError(err, "Couldn't delete the product"));
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <>
      <AdminHeader
        title="Products"
        subtitle={`${products.length} products in the catalogue`}
        action={
          <button type="button" onClick={() => open(null)} className="btn btn-primary">
            <FiPlus className="h-4 w-4" /> Add product
          </button>
        }
      />

      <Panel>
        <div className="flex flex-wrap items-center gap-3 border-b border-neutral-200 p-4">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search products" />
          <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="field h-10 w-auto">
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <Table head={["Product", "Category", { label: "Price", align: "right" }, { label: "Stock", align: "right" }, "Featured", { label: "Actions", align: "right" }]}>
          {loading ? (
            <EmptyRow colSpan={6}>Loading products…</EmptyRow>
          ) : rows.length === 0 ? (
            <EmptyRow colSpan={6}>No products found.</EmptyRow>
          ) : (
            rows.map((p) => (
              <tr key={p.id} className="hover:bg-neutral-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="h-11 w-11 shrink-0 rounded bg-neutral-100">
                      {p.imageUrl && <img src={p.imageUrl} alt="" className="h-full w-full object-contain p-1 mix-blend-multiply" />}
                    </span>
                    <span className="line-clamp-2 max-w-xs font-medium">{p.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-neutral-600">{p.categoryName}</td>
                <td className="px-4 py-3 text-right font-medium">{formatPrice(p.price)}</td>
                <td className={`px-4 py-3 text-right font-medium ${stockTone(p.stock)}`}>{p.stock}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleFeatured(p)}
                    aria-pressed={p.isFeatured}
                    aria-label={p.isFeatured ? "Remove from featured" : "Mark as featured"}
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${p.isFeatured ? "bg-brand text-ink" : "text-neutral-400 hover:bg-neutral-100"}`}
                  >
                    <FiStar className={`h-4 w-4 ${p.isFeatured ? "fill-ink" : ""}`} />
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button type="button" onClick={() => open(p)} className="rounded p-2 text-neutral-600 hover:bg-neutral-100 hover:text-ink" aria-label="Edit">
                      <FiEdit2 className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => handleDelete(p)} className="rounded p-2 text-neutral-600 hover:bg-red-50 hover:text-red-600" aria-label="Delete">
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </Table>
        <Pager page={page} total={visible.length} pageSize={PAGE_SIZE} onPage={setPage} />
      </Panel>

      {editing && (
        <Modal title={editing.id ? "Edit product" : "New product"} onClose={() => setEditing(null)} width="max-w-2xl">
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-[140px_1fr]">
            <div className="flex aspect-square items-center justify-center rounded-md bg-neutral-100">
              {form.imageUrl ? (
                <img src={form.imageUrl} alt="Preview" className="h-full w-full object-contain p-2 mix-blend-multiply" />
              ) : (
                <span className="text-xs text-neutral-400">No image</span>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="p-name">Name</label>
                <input id="p-name" className="field" value={form.name} onChange={set("name")} required />
              </div>
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="p-img">Image URL</label>
                <input id="p-img" className="field" value={form.imageUrl} onChange={set("imageUrl")} placeholder="/Allproducts/pro1.jpg or https://…" />
              </div>
              <div>
                <label className="field-label" htmlFor="p-price">Price (₹)</label>
                <input id="p-price" type="number" min="0" step="1" className="field" value={form.price} onChange={set("price")} required />
              </div>
              <div>
                <label className="field-label" htmlFor="p-stock">Stock</label>
                <input id="p-stock" type="number" min="0" step="1" className="field" value={form.stock} onChange={set("stock")} required />
              </div>
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="p-cat">Category</label>
                <select id="p-cat" className="field" value={form.categoryId} onChange={set("categoryId")} required>
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="p-desc">Description</label>
              <textarea id="p-desc" rows={4} className="field" value={form.description} onChange={set("description")} />
            </div>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" checked={form.isFeatured} onChange={set("isFeatured")} className="h-4 w-4 accent-ink" />
              Feature on the home page (Bestsellers)
            </label>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost">Cancel</button>
              <button type="submit" disabled={saving} className="btn btn-dark">{saving ? "Saving…" : "Save product"}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
};

export default AdminProducts;
