import api from "./api";

// Products and categories are fetched once per page load and shared by the
// header, home page, listing and product pages.
let productsPromise = null;
let categoriesPromise = null;

export const getProducts = () => {
  if (!productsPromise) {
    productsPromise = api
      .get("/product")
      .then((res) => res.data?.data || [])
      .catch((err) => {
        productsPromise = null;
        throw err;
      });
  }
  return productsPromise;
};

// Drop the cached product list so the next read fetches fresh data
// (e.g. after a review changes a product's rating).
export const invalidateProducts = () => {
  productsPromise = null;
};

export const getCategories = () => {
  if (!categoriesPromise) {
    categoriesPromise = api
      .get("/category")
      .then((res) => res.data?.data || [])
      .catch((err) => {
        categoriesPromise = null;
        throw err;
      });
  }
  return categoriesPromise;
};

const CATEGORY_IMAGES = {
  "protein powder": "/catogories/cato9.webp",
  creatine: "/catogories/cato2.webp",
  "pre workout": "/catogories/cato7.webp",
  multivitamin: "/catogories/cato8.webp",
};

/** A representative image for a category: a curated image, else a product photo. */
export const categoryImage = (name, products = []) => {
  const curated = CATEGORY_IMAGES[name?.toLowerCase()];
  if (curated) return curated;
  const product = products.find((p) => p.categoryName === name && p.imageUrl);
  return product?.imageUrl || "/catogories/cato9.webp";
};

export const categoryUrl = (name) =>
  `/products?category=${encodeURIComponent(name)}`;
