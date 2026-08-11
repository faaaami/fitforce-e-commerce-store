import React, { useEffect, useState } from "react";
import api from "../../Services/api";
import { RiEditLine, RiDeleteBinLine, RiAddLine, RiCloseLine } from "react-icons/ri";

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [name, setName] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const categoriesPerPage = 6; // Increased slightly for better density

  const loadCategories = async () => {
    try {
      const res = await api.get("/admin/categories");
      setCategories(res.data.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await loadCategories();
      setLoading(false);
    };
    fetchData();
  }, []);

  const totalPages = Math.ceil(categories.length / categoriesPerPage);
  const indexOfLast = currentPage * categoriesPerPage;
  const indexOfFirst = indexOfLast - categoriesPerPage;
  const currentCategories = categories.slice(indexOfFirst, indexOfLast);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await api.put(`/admin/categories/${editingCategory.id}`, { name });
      } else {
        await api.post("/admin/categories", { name });
      }
      await loadCategories();
      setShowModal(false);
      setCurrentPage(1);
    } catch (error) {
      alert("Operation failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      await loadCategories();
    } catch (error) {
      console.log(error);
    }
  };

  if (loading) return <div className="p-10 text-center font-bold">Loading categories...</div>;

  return (
    <div className="p-6 bg-[#F9FAFB] min-h-screen">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-black text-black">Categories</h1>
          <p className="text-gray-500 text-sm">Manage your product classifications</p>
        </div>
        <button
          onClick={() => { setEditingCategory(null); setName(""); setShowModal(true); }}
          className="bg-black text-yellow-400 px-6 py-3 rounded-xl font-bold hover:bg-gray-900 transition flex items-center gap-2 shadow-lg"
        >
          <RiAddLine /> Add New
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[300px]">
          <thead className="bg-gray-100 text-gray-500 text-[10px] uppercase tracking-widest">
            <tr>
              <th className="p-4">Category Name</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {currentCategories.map((category) => (
              <tr key={category.id} className="hover:bg-yellow-50/50 transition">
                <td className="p-4 font-bold text-gray-900">{category.name}</td>
                <td className="p-4 text-right flex justify-end gap-2">
                  <button onClick={() => { setEditingCategory(category); setName(category.name); setShowModal(true); }} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg">
                    <RiEditLine size={18} />
                  </button>
                  <button onClick={() => handleDelete(category.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg">
                    <RiDeleteBinLine size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white p-8 rounded-2xl w-full max-w-sm shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black">{editingCategory ? "Edit Category" : "New Category"}</h2>
              <button onClick={() => setShowModal(false)}><RiCloseLine size={24}/></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Protein, Creatine"
                className="w-full border-2 border-gray-100 p-3 rounded-xl focus:border-yellow-400 outline-none"
                required
              />
              <button type="submit" className="w-full bg-black text-yellow-400 py-3 rounded-xl font-bold hover:bg-gray-900 transition">
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;







