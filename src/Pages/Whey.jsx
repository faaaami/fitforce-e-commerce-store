import React, { useEffect, useState } from "react";
import api from "../Services/api";
import ProductCard from "../Components/ProductCard";
import Navbar from "../Components/Navbar";

const Whey = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get("/product");

        console.log(res.data);

        setProducts(res.data.data || []);
      } catch (err) {
        console.log(err);
      }
    };

    fetchProducts();
  }, []);

  const wheyProducts = products.filter(
    (item) => item.categoryName === "Protein Powder"
  );

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-white px-4 sm:px-6 md:px-10 py-10">
        <h1 className="text-2xl sm:text-3xl font-bold text-center mb-10">
          Protein Powder
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">

          {wheyProducts.length > 0 ? (
            wheyProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
              />
            ))
          ) : (
            <h2>No Products Found</h2>
          )}

        </div>
      </div>
    </>
  );
};

export default Whey;