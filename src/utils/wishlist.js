const WISHLIST_KEY = "anjola-wishlist";

export const getWishlist = () => {
  try {
    return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
  } catch {
    return [];
  }
};

export const saveWishlist = (wishlist) => {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
};

export const isInWishlist = (productId) => {
  return getWishlist().some(
    (item) => item.id === productId
  );
};

export const toggleWishlist = (product) => {
  const wishlist = getWishlist();

  const exists = wishlist.some(
    (item) => item.id === product.id
  );

  const updatedWishlist = exists
    ? wishlist.filter((item) => item.id !== product.id)
    : [...wishlist, product];

  saveWishlist(updatedWishlist);

  return updatedWishlist;
};

export const removeFromWishlist = (productId) => {
  const updatedWishlist = getWishlist().filter(
    (item) => item.id !== productId
  );

  saveWishlist(updatedWishlist);

  return updatedWishlist;
};
