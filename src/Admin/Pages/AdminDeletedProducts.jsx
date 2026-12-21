import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FiRotateCcw } from "react-icons/fi";

import api from "../../Services/api";
import { apiError, formatPrice } from "../../utils/format";
import { AdminHeader, EmptyRow, Panel, Table } from "../AdminUI";

const AdminDeletedProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/products/deleted")
      .then((res) => setProducts(res.data.data || []))
      .catch((err) => toast.error(apiError(err, "Couldn't load deleted products")))
      .finally(() => setLoading(false));
  }, []);

  const handleRestore = async (product) => {
    try {
      await api.put(`/admin/products/restore/${product.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      toast.success(`${product.name} restored`);
    } catch (err) {
      toast.error(apiError(err, "Restore failed"));
    }
  };

  return (
    <>
      <AdminHeader title="Deleted products" subtitle="Restore a product to put it back in the store" />
      <Panel>
        <Table head={["Product", "Category", { label: "Price", align: "right" }, { label: "", align: "right" }]} minWidth={560}>
          {loading ? (
            <EmptyRow colSpan={4}>Loading…</EmptyRow>
          ) : products.length === 0 ? (
            <EmptyRow colSpan={4}>Nothing here. Deleted products will appear in this list.</EmptyRow>
          ) : (
            products.map((p) => (
              <tr key={p.id} className="hover:bg-neutral-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="h-11 w-11 shrink-0 rounded bg-neutral-100">
                      {p.imageUrl && <img src={p.imageUrl} alt="" className="h-full w-full object-contain p-1 opacity-60 mix-blend-multiply" />}
                    </span>
                    <span className="font-medium">{p.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-neutral-600">{p.categoryName}</td>
                <td className="px-4 py-3 text-right">{formatPrice(p.price)}</td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => handleRestore(p)} className="btn btn-outline btn-sm">
                    <FiRotateCcw className="h-4 w-4" /> Restore
                  </button>
                </td>
              </tr>
            ))
          )}
        </Table>
      </Panel>
    </>
  );
};

export default AdminDeletedProducts;
