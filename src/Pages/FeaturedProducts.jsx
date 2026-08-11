import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import api from "../Services/api";
import ProductCard from "../Components/ProductCard";

const FeaturedProducts = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get("/product/featured");
        console.log("Featured products:", res.data);
        const data = res.data?.data ?? res.data;
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.log("Error fetching featured products:", err);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className="px-4 sm:px-6 md:px-10 py-12 sm:py-16 bg-black">
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mb-8 sm:mb-12 text-center text-white">
        Featured <span className="text-yellow-400">Products</span>
        <div className="mx-auto mt-4 h-1 w-24 bg-yellow-400"></div>
      </h1>

      {products.length > 0 && (
        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          spaceBetween={30}
          slidesPerView={1}
          autoplay={{ delay: 2500, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          navigation
          loop={true}
          breakpoints={{
            640: { slidesPerView: 2 },
            768: { slidesPerView: 3 },
            1024: { slidesPerView: 4 },
          }}
          className="featured-swiper pb-12"
        >
          {products.map((product) => (
            <SwiperSlide key={product.id}>
              <div className="hover:scale-105 transition-transform duration-300">
                <ProductCard product={product} />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </div>
  );
};

export default FeaturedProducts;
