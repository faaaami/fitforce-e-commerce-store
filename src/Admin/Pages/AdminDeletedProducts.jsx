import React, { useEffect, useState } from "react";
import api from "../../Services/api";
import { RiRefreshLine, RiDeleteBack2Line, RiInboxArchiveLine } from "react-icons/ri";

const AdminDeletedProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 6;

  const loadDeletedProducts = async () => {
    try {
      const res = await api.get("/admin/products/deleted");
      setProducts(res.data.data || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeletedProducts();
  }, []);

  const handleRestore = async (id) => {
    try {
      await api.put(`/admin/products/restore/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      
      // Prevent stranding the user on an empty page if they restore the last item on it
      if (currentProducts.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
    } catch (error) {
      console.log(error);
      alert("Restore failed");
    }
  };

  // Pagination Calculations
  const totalPages = Math.ceil(products.length / productsPerPage);
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = products.slice(indexOfFirstProduct, indexOfLastProduct);

  const goToNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const goToPrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));

  if (loading) return <div className="p-10 text-center font-bold">Loading archived products...</div>;

  return (
    <div className="p-6 bg-[#F9FAFB] min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-black text-black">Archived Products</h1>
        <p className="text-gray-500 text-sm">Restore or review soft-deleted items</p>
      </div>

      {products.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-gray-100 text-center shadow-sm">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <RiInboxArchiveLine className="text-4xl text-gray-300" />
          </div>
          <h2 className="text-lg font-bold">No archived products</h2>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[600px]">
            <thead className="bg-gray-100 text-gray-500 text-[10px] uppercase tracking-widest">
              <tr>
                <th className="p-4">Image</th>
                <th className="p-4">Product Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {currentProducts.map((product) => (
                <tr key={product.id} className="hover:bg-yellow-50/50 transition">
                  <td className="p-4">
                    <img src={product.imageUrl} alt={product.name} className="w-12 h-12 rounded-lg object-cover" />
                  </td>
                  <td className="p-4 font-bold text-gray-900">{product.name}</td>
                  <td className="p-4 text-sm text-gray-500">{product.categoryName}</td>
                  <td className="p-4 font-black">₹{product.price}</td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleRestore(product.id)}
                      className="bg-black text-yellow-400 px-4 py-2 rounded-lg font-bold text-[11px] hover:bg-gray-900 transition flex items-center gap-2 ml-auto"
                    >
                      <RiRefreshLine /> Restore
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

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
    </div>
  );
};

export default AdminDeletedProducts;