import { createContext, useContext, useEffect, useState } from "react";

const CollectionContext = createContext(null);
const COLLECTIONS_KEY = "anjola-collections";

const initialCollections = [
  {
    id: "necklaces",
    name: "Necklaces",
    description: "Elegant pieces for every occasion.",
    image: "",
    active: true,
  },
  {
    id: "bracelets",
    name: "Bracelets",
    description: "Beautiful details for your wrist.",
    image: "",
    active: true,
  },
  {
    id: "earrings",
    name: "Earrings",
    description: "Timeless elegance in every detail.",
    image: "",
    active: true,
  },
  {
    id: "rings",
    name: "Rings",
    description: "Statement pieces made to shine.",
    image: "",
    active: true,
  },
];

export function CollectionProvider({ children }) {
  const [collections, setCollections] = useState(() => {
    try {
      const saved = localStorage.getItem(COLLECTIONS_KEY);
      return saved ? JSON.parse(saved) : initialCollections;
    } catch (error) {
      console.error("Could not load collections:", error);
      return initialCollections;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(collections));
    } catch (error) {
      console.error("Could not save collections:", error);
    }
  }, [collections]);

  return (
    <CollectionContext.Provider value={{ collections, setCollections }}>
      {children}
    </CollectionContext.Provider>
  );
}

export function useCollections() {
  const context = useContext(CollectionContext);

  if (!context) {
    throw new Error("useCollections must be used inside CollectionProvider");
  }

  return context;
}