const CART_STORAGE_KEY = "veyora_guest_cart";
const CART_UPDATED_EVENT = "veyora:cart-updated";

export interface GuestCartItem {
  productId: string;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
  size?: string;
  color?: string;
}

interface CartProduct {
  id: string;
  name: string;
  price: number;
  stock: number;
  images: string[];
}

export function readGuestCart(): GuestCartItem[] {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (!savedCart) return [];
    const parsed: unknown = JSON.parse(savedCart);
    return Array.isArray(parsed) ? (parsed as GuestCartItem[]) : [];
  } catch {
    return [];
  }
}

export function getGuestCartCount(): number {
  return readGuestCart().reduce((total, item) => total + item.quantity, 0);
}

export function addGuestCartItem(
  product: CartProduct,
  options: { size?: string; color?: string } = {},
): void {
  const cart = readGuestCart();
  const existingItem = cart.find(
    (item) =>
      item.productId === product.id &&
      item.size === options.size &&
      item.color === options.color,
  );

  if (existingItem) {
    existingItem.quantity = Math.min(existingItem.quantity + 1, product.stock);
  } else {
    cart.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0] ?? null,
      quantity: 1,
      ...options,
    });
  }

  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event(CART_UPDATED_EVENT));
}

export function subscribeToGuestCart(callback: () => void): () => void {
  window.addEventListener(CART_UPDATED_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CART_UPDATED_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
