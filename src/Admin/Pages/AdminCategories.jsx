import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FiEdit2, FiPlus, FiTrash2 } from "react-icons/fi";

import api from "../../Services/api";
import { apiError } from "../../utils/format";
import { AdminHeader, EmptyRow, Modal, Panel, Table } from "../AdminUI";

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await api.get("/admin/categories");
      setCategories(res.data.data || []);
    } catch (err) {
      toast.error(apiError(err, "Couldn't load categories"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const open = (category) => {
    setEditing(category || {});
    setForm({ name: category?.name || "", description: category?.description || "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name: form.name.trim(), description: form.description.trim() };
      if (editing?.id) await api.put(`/admin/categories/${editing.id}`, payload);
      else await api.post("/admin/categories", payload);
      toast.success(editing?.id ? "Category updated" : "Category added");
      setEditing(null);
      await load();
    } catch (err) {
      toast.error(apiError(err, "Couldn't save the category"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`Delete the "${category.name}" category?`)) return;
    try {
      await api.delete(`/admin/categories/${category.id}`);
      toast.success("Category deleted");
      await load();
    } catch (err) {
      toast.error(apiError(err, "Couldn't delete the category"));
    }
  };

  return (
    <>
      <AdminHeader
        title="Categories"
        subtitle="Categories appear in the store menu and filters"
        action={
          <button type="button" onClick={() => open(null)} className="btn btn-primary">
            <FiPlus className="h-4 w-4" /> Add category
          </button>
        }
      />
      <Panel>
        <Table head={["Name", "Description", { label: "Actions", align: "right" }]} minWidth={560}>
          {loading ? (
            <EmptyRow colSpan={3}>Loading…</EmptyRow>
          ) : categories.length === 0 ? (
            <EmptyRow colSpan={3}>No categories yet.</EmptyRow>
          ) : (
            categories.map((c) => (
              <tr key={c.id} className="hover:bg-neutral-50">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-neutral-600">{c.description || <span className="text-neutral-400">—</span>}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button type="button" onClick={() => open(c)} className="rounded p-2 text-neutral-600 hover:bg-neutral-100 hover:text-ink" aria-label={`Edit ${c.name}`}>
                      <FiEdit2 className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => handleDelete(c)} className="rounded p-2 text-neutral-600 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${c.name}`}>
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </Table>
      </Panel>

      {editing && (
        <Modal title={editing.id ? "Edit category" : "New category"} onClose={() => setEditing(null)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="field-label" htmlFor="c-name">Name</label>
              <input id="c-name" className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="field-label" htmlFor="c-desc">Description</label>
              <textarea id="c-desc" rows={3} className="field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Shown under the category title in the store" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost">Cancel</button>
              <button type="submit" disabled={saving} className="btn btn-dark">{saving ? "Saving…" : "Save"}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
};

export default AdminCategories;
