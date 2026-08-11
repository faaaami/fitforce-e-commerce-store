import React, { useEffect, useState } from "react";
import api from "../../Services/api";
import { RiEditLine, RiDeleteBinLine, RiAddLine, RiStarFill, RiStarLine, RiCloseLine } from "react-icons/ri";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState({
    name: "", imageUrl: "", description: "", price: "", stock: "", categoryId: "", isFeatured: false,
  });
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 6;

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([loadProducts(), loadCategories()]);
      setLoading(false);
    };
    loadData();
  }, []);

  const loadProducts = async () => {
    try {
      const res = await api.get("/admin/products");
      setProducts(res.data.data || []);
    } catch (error) { console.log(error); }
  };

  const loadCategories = async () => {
    try {
      const res = await api.get("/admin/categories");
      setCategories(res.data.data || []);
    } catch (error) { console.log(error); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
      if (editingProduct) {
        await api.put(`/admin/products/${editingProduct.id}`, payload);
      } else {
        await api.post("/admin/products", payload);
      }
      await loadProducts();
      setShowModal(false);
    } catch (error) { alert("Operation failed"); }
  };

  const toggleFeatured = async (product) => {
    try {
      const newValue = !product.isFeatured;
      await api.put(`/admin/products/${product.id}/featured?isFeatured=${newValue}`);
      loadProducts();
    } catch (error) { alert("Failed to update status"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await api.delete(`/admin/products/${id}`);
    loadProducts();
  };

  // Pagination Calculations
  const totalPages = Math.ceil(products.length / productsPerPage);
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = products.slice(indexOfFirstProduct, indexOfLastProduct);

  const goToNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const goToPrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));

  return (
    <div className="p-6 bg-[#F9FAFB] min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-black text-black">Product Inventory</h1>
          <p className="text-gray-500 text-sm">Manage your catalog items</p>
        </div>
        <button
          onClick={() => { setEditingProduct(null); setForm({name: "", imageUrl: "", description: "", price: "", stock: "", categoryId: "", isFeatured: false}); setShowModal(true); }}
          className="bg-black text-yellow-400 px-6 py-3 rounded-xl font-bold hover:bg-gray-900 transition flex items-center gap-2 shadow-lg"
        >
          <RiAddLine /> Add Product
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[700px]">
          <thead className="bg-gray-100 text-gray-500 text-[10px] uppercase tracking-widest">
            <tr>
              <th className="p-4">Image</th>
              <th className="p-4">Product Name</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4 text-center">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {currentProducts.map((product) => (
              <tr key={product.id} className="hover:bg-yellow-50/50 transition">
                <td className="p-4"><img src={product.imageUrl} className="w-12 h-12 rounded-lg object-cover" alt="" /></td>
                <td className="p-4 font-bold text-gray-900">{product.name}</td>
                <td className="p-4 text-sm text-gray-500">{product.categoryName}</td>
                <td className="p-4 font-black">₹{product.price}</td>
                <td className="p-4 text-sm font-bold">{product.stock} left</td>
                <td className="p-4 text-center">
                  <span className={`px-3 py-1 rounded-lg text-[10px] font-bold ${product.isFeatured ? "bg-black text-yellow-400" : "bg-gray-100 text-gray-400"}`}>
                    {product.isFeatured ? "FEATURED" : "STANDARD"}
                  </span>
                </td>
                <td className="p-4 text-right flex justify-end gap-2">
                  <button onClick={() => { setEditingProduct(product); setForm(product); setShowModal(true); }} className="text-blue-600 p-2 hover:bg-blue-50 rounded-lg"><RiEditLine size={18}/></button>
                  <button onClick={() => handleDelete(product.id)} className="text-red-500 p-2 hover:bg-red-50 rounded-lg"><RiDeleteBinLine size={18}/></button>
                  <button onClick={() => toggleFeatured(product)} className="text-yellow-500 p-2 hover:bg-yellow-50 rounded-lg">
                    {product.isFeatured ? <RiStarFill size={18}/> : <RiStarLine size={18}/>}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      {/* Pagination Controls */}
      {products.length > 0 && (
        <div className="flex justify-between items-center mt-6 px-4">
          <p className="text-sm text-gray-500">
            Showing <span className="font-bold text-gray-900">{indexOfFirstProduct + 1}</span> to <span className="font-bold text-gray-900">{Math.min(indexOfLastProduct, products.length)}</span> of <span className="font-bold text-gray-900">{products.length}</span> entries
          </p>
          
          <div className="flex gap-2">
            <button
              onClick={goToPrevPage}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-gray-200 bg-white rounded-xl text-sm font-bold text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
            >
              Previous
            </button>
            <button
              onClick={goToNextPage}
              disabled={currentPage === totalPages || totalPages === 0}
              className="px-4 py-2 border border-gray-200 bg-white rounded-xl text-sm font-bold text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white p-8 rounded-2xl w-full max-w-lg shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black">{editingProduct ? "Edit Product" : "New Product"}</h2>
              <button onClick={() => setShowModal(false)}><RiCloseLine size={24}/></button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
              <input name="name" placeholder="Name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="col-span-2 border-2 p-3 rounded-xl outline-none focus:border-yellow-400" required />
              <input name="imageUrl" placeholder="Image URL" value={form.imageUrl} onChange={(e) => setForm({...form, imageUrl: e.target.value})} className="col-span-2 border-2 p-3 rounded-xl outline-none focus:border-yellow-400" />
              <input name="price" type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({...form, price: e.target.value})} className="border-2 p-3 rounded-xl outline-none focus:border-yellow-400" required />
              <input name="stock" type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({...form, stock: e.target.value})} className="border-2 p-3 rounded-xl outline-none focus:border-yellow-400" required />
              <select name="categoryId" value={form.categoryId} onChange={(e) => setForm({...form, categoryId: e.target.value})} className="col-span-2 border-2 p-3 rounded-xl outline-none focus:border-yellow-400" required>
                <option value="">Select Category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <button type="submit" className="col-span-2 bg-black text-yellow-400 py-3 rounded-xl font-bold hover:bg-gray-900 transition">Save Product</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;