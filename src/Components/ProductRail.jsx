import React, { useRef } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import ProductCard from "./ProductCard";

/** Horizontally scrolling row of product cards with arrow controls. */
const ProductRail = ({ products }) => {
  const ref = useRef(null);
  const scroll = (dir) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={ref}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {products.map((p) => (
          <div key={p.id} className="w-[70%] shrink-0 snap-start sm:w-[44%] md:w-[31%] lg:w-[calc(25%-12px)]">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
      {products.length > 4 && (
        <>
          <button type="button" onClick={() => scroll(-1)} aria-label="Scroll left" className="absolute -left-5 top-1/3 hidden h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-md hover:border-ink lg:flex">
            <FiChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Scroll right" className="absolute -right-5 top-1/3 hidden h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-md hover:border-ink lg:flex">
            <FiChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </div>
  );
};

export default ProductRail;
