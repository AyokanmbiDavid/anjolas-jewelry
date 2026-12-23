import { createContext, useContext, useEffect, useState } from "react";
import initialProducts from "../data/products";

const ProductContext = createContext(null);
const PRODUCTS_KEY = "anjola-products";

export function ProductProvider({ children }) {
  const [products, setProducts] = useState(() => {
    try {
      const savedProducts = localStorage.getItem(PRODUCTS_KEY);

      return savedProducts
        ? JSON.parse(savedProducts)
        : initialProducts;
    } catch (error) {
      console.error("Could not load products:", error);
      return initialProducts;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
    } catch (error) {
      console.error("Could not save products:", error);
    }
  }, [products]);

  return (
    <ProductContext.Provider value={{ products, setProducts }}>
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);

  if (!context) {
    throw new Error("useProducts must be used inside ProductProvider");
  }

  return context;
}