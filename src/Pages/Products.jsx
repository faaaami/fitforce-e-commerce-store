import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../Services/api";
import ProductCard from "../Components/ProductCard";
import Navbar from "../Components/Navbar";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 8; // Adjust this number as needed

  const location = useLocation();

  useEffect(() => {
    loadProducts();
  }, [location.search]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams(location.search);
      const search = params.get("search");

      const response = await api.get(
        search
          ? `/product?search=${encodeURIComponent(search)}`
          : "/product"
      );

      setProducts(response.data.data || []);
      setCurrentPage(1); // Reset to page 1 on new search
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // Pagination Logic
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = products.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(products.length / productsPerPage);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-white px-4 sm:px-6 md:px-10 py-10">
        <h1 className="text-2xl sm:text-3xl font-bold text-center mb-10">
          Our Products
        </h1>

        {products.length === 0 ? (
            <p className="text-center text-gray-500">No products found.</p>
        ) : (
            <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {currentProducts.map((item) => (
                    <ProductCard
                    key={item.id}
                    product={item}
                    />
                ))}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="flex flex-wrap justify-center items-center gap-2 mt-12">
                        <button
                            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="px-4 py-2 bg-black text-yellow-400 rounded-lg disabled:opacity-50"
                        >
                            Prev
                        </button>
                        
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                className={`px-4 py-2 rounded-lg ${
                                    currentPage === page 
                                    ? "bg-yellow-400 text-black font-bold" 
                                    : "bg-gray-200 text-black"
                                }`}
                            >
                                {page}
                            </button>
                        ))}

                        <button
                            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                            className="px-4 py-2 bg-black text-yellow-400 rounded-lg disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                )}
            </>
        )}
      </div>
    </>
  );
};

export default Products;