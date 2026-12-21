import { useEffect, useState } from "react";
import { getCategories, getProducts } from "../Services/catalog";

export const useCatalog = () => {
  const [state, setState] = useState({
    products: [],
    categories: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    let alive = true;

    Promise.all([getProducts(), getCategories()])
      .then(([products, categories]) => {
        if (alive) setState({ products, categories, loading: false, error: null });
      })
      .catch((error) => {
        if (alive) setState((s) => ({ ...s, loading: false, error }));
      });

    return () => {
      alive = false;
    };
  }, []);

  return state;
};
