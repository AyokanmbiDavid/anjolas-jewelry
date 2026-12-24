import { createContext, useContext, useEffect, useState } from "react";
import { getCollections } from "../services/collectionService";

const CollectionContext = createContext(null);

export function CollectionProvider({ children }) {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshCollections = async () => {
    try {
      setError("");
      const data = await getCollections();
      setCollections(data);
    } catch (err) {
      console.error("Could not load collections:", err);
      setError(err.message || "Could not load collections.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshCollections();
  }, []);

  return (
    <CollectionContext.Provider
      value={{
        collections,
        setCollections,
        loading,
        error,
        refreshCollections,
      }}
    >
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