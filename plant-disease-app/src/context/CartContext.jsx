import { createContext, useContext, useState, useEffect } from 'react';
import { getMyDistrictDiscount, getProducts } from '../services/api';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [districtDiscount, setDistrictDiscount] = useState({ district: '', discountPercent: 0 });

  useEffect(() => {
    let active = true;
    const loadDiscount = async () => {
      try {
        const offer = await getMyDistrictDiscount();
        if (active) setDistrictDiscount(offer);
      } catch {
        if (active) setDistrictDiscount({ district: '', discountPercent: 0 });
      }
    };
    loadDiscount();
    window.addEventListener('leafcare-auth-changed', loadDiscount);
    return () => {
      active = false;
      window.removeEventListener('leafcare-auth-changed', loadDiscount);
    };
  }, []);

  // Keep cart prices updated with the latest MongoDB product prices
  useEffect(() => {
    async function syncCartPrices() {
      try {
        const products = await getProducts();
        setItems((currentItems) =>
          currentItems.map((item) => {
            const latestProduct = products.find(
              (product) => String(product.id) === String(item.id)
            );
            if (!latestProduct) return item;
            return {
              ...item,
              name: latestProduct.name,
              price: Number(latestProduct.price),
            };
          })
        );
      } catch (error) {
        console.error('Unable to sync cart prices:', error.message);
      }
    }
    syncCartPrices();
  }, []);

  // Save cart whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  function addToCart(product) {
    const existing = items.find(
      (i) => String(i.id) === String(product.id)
    );
    if (existing) {
      setItems(
        items.map((i) =>
          String(i.id) === String(product.id)
            ? { ...i, qty: i.qty + 1 }
            : i
        )
      );
    } else {
      setItems([
        ...items,
        {
          id: product.id,
          name: product.name,
          price: Number(product.price),
          qty: 1,
        },
      ]);
    }
  }

  function changeQty(id, change) {
    setItems(
      items
        .map((i) =>
          String(i.id) === String(id)
            ? { ...i, qty: i.qty + change }
            : i
        )
        .filter((i) => i.qty > 0)
    );
  }

  function removeItem(id) {
    setItems(items.filter((i) => String(i.id) !== String(id)));
  }

  function clearCart() {
    setItems([]);
  }

  const totalItems = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const discountPercent = Number(districtDiscount.discountPercent || 0);
  const discountAmount = Math.round(subtotal * discountPercent) / 100;
  const totalPrice = Math.max(0, subtotal - discountAmount);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        changeQty,
        removeItem,
        clearCart,
        totalItems,
        subtotal,
        discountAmount,
        districtDiscount,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext);
}