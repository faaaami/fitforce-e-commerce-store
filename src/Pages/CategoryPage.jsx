import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../Services/api";
import Navbar from "../Components/Navbar";
import ProductCard from "../Components/ProductCard";

const CategoryPage = () => {
  const { category } = useParams();

  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchProducts();
  }, [category]);

  const fetchProducts = async () => {
    try {
      const res = await api.get("/product");

      setProducts(res.data.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  const filteredProducts = products.filter(
    (item) =>
      item.categoryName?.toLowerCase() ===
      decodeURIComponent(category).toLowerCase()
  );

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-white px-4 sm:px-6 md:px-10 py-10">

        <h1 className="text-2xl sm:text-3xl font-bold text-center mb-10">
          {decodeURIComponent(category)}
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">

          {filteredProducts.length > 0 ? (
            filteredProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
              />
            ))
          ) : (
            <p className="col-span-full text-center">
              No products found.
            </p>
          )}

        </div>

      </div>
    </>
  );
};

export default CategoryPage;