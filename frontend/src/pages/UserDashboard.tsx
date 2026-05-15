/* eslint-disable */
import { useState, useEffect, useCallback } from "react";
import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import { useAuth } from "../context/AuthContext";
import { api } from "../utils/api";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number | string;
  stock: number;
  category: string;
  image: string;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface OrderProduct {
  name: string;
  image: string;
  price: number | string;
  OrderItem?: { quantity: number; price: number | string };
}

interface Order {
  id: string;
  totalAmount: number | string;
  status: string;
  createdAt: string;
  shippingCity?: string;
  shippingCountry?: string;
  products: OrderProduct[];
}

interface ShippingAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

interface PayPalCheckoutButtonsProps {
  cart: CartItem[];
  shippingAddress: ShippingAddress;
  token: string;
  onSuccess: () => void;
  validateCheckout: () => boolean;
}

function PayPalCheckoutButtons({
  cart,
  shippingAddress,
  token,
  onSuccess,
  validateCheckout,
}: PayPalCheckoutButtonsProps) {
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  const orderPayload = {
    products: cart.map((i) => ({
      product: i.product.id,
      quantity: i.quantity,
    })),
  };

  return (
    <div className="space-y-3">
      {paymentError && (
        <p className="text-sm text-red-600">{paymentError}</p>
      )}

      {paymentLoading && (
        <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm text-blue-700">
          Completing PayPal payment...
        </div>
      )}

      <PayPalButtons
        style={{ layout: "vertical", shape: "rect", label: "paypal" }}
        disabled={paymentLoading}
        createOrder={async () => {
          setPaymentError("");
          if (!validateCheckout()) {
            throw new Error("Checkout information is incomplete");
          }

          const order = await api.post(
            "/orders/paypal-order",
            orderPayload,
            token,
          );
          return order.id;
        }}
        onApprove={async (data) => {
          if (!data.orderID) {
            setPaymentError("PayPal did not return an order ID.");
            return;
          }

          setPaymentLoading(true);
          setPaymentError("");

          try {
            await api.post(
              `/orders/paypal-order/${data.orderID}/capture`,
              {},
              token,
            );

            await api.post(
              "/orders",
              {
                ...orderPayload,
                shippingAddress,
                paypalOrderId: data.orderID,
              },
              token,
            );

            onSuccess();
          } catch (e: any) {
            setPaymentError(e.message || "Unable to complete PayPal payment.");
          } finally {
            setPaymentLoading(false);
          }
        }}
        onError={(error) => {
          console.error(error);
          setPaymentError("PayPal checkout failed. Please try again.");
        }}
        onCancel={() => {
          setPaymentError("PayPal checkout was cancelled.");
        }}
      />
    </div>
  );
}

export default function UserDashboard() {
  const { user, token, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"shop" | "orders">("shop");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [previewImage, setPreviewImage] = useState<{ src: string; name: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [paypalClientId, setPaypalClientId] = useState("");
  const [paypalCurrency, setPaypalCurrency] = useState("USD");
  const [paypalConfigLoading, setPaypalConfigLoading] = useState(false);
  const [paypalConfigError, setPaypalConfigError] = useState("");
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    street: "", city: "", state: "", zipCode: "", country: "",
  });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get("/products");
      setProducts(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const data = await api.get("/orders", token!);
      setOrders(data);
    } catch (e) {
      console.error(e);
    } finally {
      setOrdersLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (activeTab === "orders") fetchOrders();
  }, [activeTab, fetchOrders]);

  useEffect(() => {
    if (!showCart || cart.length === 0 || paypalClientId || paypalConfigLoading || !token) return;

    const fetchPayPalConfig = async () => {
      setPaypalConfigLoading(true);
      setPaypalConfigError("");

      try {
        const config = await api.get("/orders/paypal-config", token);

        if (!config.configured || !config.clientId) {
          setPaypalConfigError(
            "PayPal is not configured. Add PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET to backend/.env, then restart the backend.",
          );
          return;
        }

        setPaypalClientId(config.clientId);
        setPaypalCurrency(config.currency || "USD");
      } catch (e: any) {
        setPaypalConfigError(e.message || "Unable to load PayPal settings.");
      } finally {
        setPaypalConfigLoading(false);
      }
    };

    fetchPayPalConfig();
  }, [cart.length, paypalClientId, paypalConfigLoading, showCart, token]);

  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(product.stock, i.quantity + 1) }
            : i,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => setCart((c) => c.filter((i) => i.product.id !== productId));

  const updateQuantity = (productId: string, delta: number) =>
    setCart((c) =>
      c.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.min(i.product.stock, Math.max(1, i.quantity + delta)) }
          : i,
      ),
    );

  const validateCheckout = () => {
    if (cart.length === 0) { alert("Your cart is empty"); return false; }
    if (!shippingAddress.street || !shippingAddress.city || !shippingAddress.country) {
      alert("Please fill in street, city, and country"); return false;
    }
    return true;
  };

  const finishPaidOrder = () => {
    setCart([]);
    setShowCart(false);
    setShippingAddress({ street: "", city: "", state: "", zipCode: "", country: "" });
    alert("Payment successful. Order placed!");
    fetchProducts();
  };

  const totalAmount = cart.reduce((s, i) => s + Number(i.product.price) * i.quantity, 0);
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  const statusColor = (s: string) =>
    s === "delivered" ? "bg-green-100 text-green-800"
    : s === "cancelled" ? "bg-red-100 text-red-800"
    : s === "shipped" ? "bg-purple-100 text-purple-800"
    : s === "processing" ? "bg-blue-100 text-blue-800"
    : "bg-yellow-100 text-yellow-800";

  const openImagePreview = (src: string, name: string) => {
    if (src) setPreviewImage({ src, name });
  };

  return (
    <div className="app-shell">
      {/* Navbar */}
      <nav className="app-topbar">
        <div className="app-container">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-slate-900">Shop</h1>
            <div className="flex items-center gap-3">
              <span className="text-gray-600 hidden sm:inline text-sm">Hi, {user?.name}</span>
              <button
                onClick={() => { setShowCart(true); }}
                className="relative primary-action px-4 py-2 text-sm"
              >
                Cart
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
              <button onClick={logout} className="danger-action px-4 py-2 text-sm">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="app-container py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-8">
          {[{ key: "shop", label: "Shop" }, { key: "orders", label: "My Orders" }].map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key as "shop" | "orders")}
              className={`soft-button px-6 py-3 font-semibold ${
                activeTab === t.key ? "soft-button-active" : ""
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Shop Tab */}
        {activeTab === "shop" && (
          <>
            {loading ? (
              <div className="flex justify-center py-16">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-gray-500 text-lg">No products available yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product) => {
                  const inCart = cart.find((i) => i.product.id === product.id);
                  return (
                    <div key={product.id} className="surface overflow-hidden hover:shadow-md transition flex flex-col">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-48 object-cover cursor-pointer"
                          onClick={() => openImagePreview(product.image, product.name)}
                          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                        />
                      ) : (
                        <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-4xl">📦</div>
                      )}
                      <div className="p-5 flex flex-col flex-1">
                        <h3 className="text-lg font-bold text-slate-900 mb-1">{product.name}</h3>
                        <p className="text-slate-500 text-sm mb-3 line-clamp-2 flex-1">{product.description}</p>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xl font-bold text-emerald-600">${Number(product.price).toFixed(2)}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            product.stock > 10 ? "bg-green-100 text-green-800"
                            : product.stock > 0 ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                          }`}>
                            {product.stock > 0 ? `${product.stock} left` : "Out of stock"}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mb-3">{product.category}</p>
                        {inCart ? (
                          <div className="flex items-center justify-between bg-blue-50 rounded-lg px-3 py-2">
                            <button onClick={() => updateQuantity(product.id, -1)} className="w-8 h-8 rounded-full bg-white shadow text-blue-600 font-bold hover:bg-blue-100">−</button>
                            <span className="font-semibold text-blue-700">{inCart.quantity} in cart</span>
                            <button onClick={() => updateQuantity(product.id, 1)} className="w-8 h-8 rounded-full bg-white shadow text-blue-600 font-bold hover:bg-blue-100">+</button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(product)}
                            disabled={product.stock === 0}
                            className={`w-full py-2 rounded-lg font-semibold transition ${
                              product.stock === 0 ? "bg-slate-200 text-slate-400 cursor-not-allowed" : "primary-action"
                            }`}
                          >
                            {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <>
            {ordersLoading ? (
              <div className="flex justify-center py-16">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-gray-500 text-lg mb-4">You haven't placed any orders yet.</p>
                <button onClick={() => setActiveTab("shop")} className="primary-action px-6 py-3">
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="surface p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                      <div>
                        <span className="font-mono text-sm text-gray-500">Order #{order.id.slice(-8).toUpperCase()}</span>
                        <p className="text-xs text-gray-400 mt-1">{new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${statusColor(order.status)}`}>
                          {order.status}
                        </span>
                        <span className="text-xl font-bold text-gray-800">${Number(order.totalAmount).toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="border-t pt-4">
                      <p className="text-sm font-medium text-gray-600 mb-2">Items:</p>
                      <div className="space-y-1">
                        {order.products?.map((p, i) => (
                          <div key={i} className="flex items-center justify-between gap-3 text-sm text-gray-700">
                            <div className="flex items-center gap-3 min-w-0">
                              {p.image ? (
                                <button
                                  type="button"
                                  onClick={() => openImagePreview(p.image, p.name)}
                                  className="w-14 h-14 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 shrink-0"
                                >
                                  <img
                                    src={p.image}
                                    alt={p.name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => { (e.currentTarget.parentElement as HTMLElement).style.display = "none"; }}
                                  />
                                </button>
                              ) : (
                                <div className="w-14 h-14 rounded-lg bg-gray-100 border border-gray-200 shrink-0" />
                              )}
                              <span className="truncate">{p.name} × {p.OrderItem?.quantity ?? 1}</span>
                            </div>
                            <span className="shrink-0">${(Number(p.OrderItem?.price ?? p.price) * (p.OrderItem?.quantity ?? 1)).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                      {order.shippingCity && (
                        <p className="text-xs text-gray-400 mt-3">📍 {order.shippingCity}{order.shippingCountry ? `, ${order.shippingCountry}` : ""}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Cart Drawer */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-transparent" onClick={() => setShowCart(false)} />
          <div className="w-full max-w-md bg-white h-full overflow-y-auto shadow-2xl flex flex-col border-l border-slate-200">
            <div className="p-6 border-b flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">Cart ({cartCount})</h2>
              <button onClick={() => setShowCart(false)} className="text-gray-400 hover:text-gray-600 text-3xl leading-none">×</button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg mb-4">Your cart is empty</p>
                  <button onClick={() => setShowCart(false)} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
                    Browse Products
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {cart.map((item) => (
                      <div key={item.product.id} className="flex items-center gap-3 border-b pb-4">
                        {item.product.image ? (
                          <button
                            type="button"
                            onClick={() => openImagePreview(item.product.image, item.product.name)}
                            className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 shrink-0"
                          >
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="w-full h-full object-cover"
                              onError={(e) => { (e.currentTarget.parentElement as HTMLElement).style.display = "none"; }}
                            />
                          </button>
                        ) : (
                          <div className="w-16 h-16 rounded-lg bg-gray-100 border border-gray-200 shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 truncate">{item.product.name}</p>
                          <p className="text-sm text-gray-500">${Number(item.product.price).toFixed(2)} each</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button onClick={() => updateQuantity(item.product.id, -1)} className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 text-sm font-bold">−</button>
                          <span className="w-6 text-center font-medium">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.product.id, 1)} className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 text-sm font-bold">+</button>
                        </div>
                        <span className="w-20 text-right font-semibold text-sm shrink-0">${(Number(item.product.price) * item.quantity).toFixed(2)}</span>
                        <button onClick={() => removeFromCart(item.product.id)} className="text-red-400 hover:text-red-600 shrink-0">✕</button>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center text-lg font-bold mb-6 border-t pt-4">
                    <span>Total</span>
                    <span className="text-green-600">${totalAmount.toFixed(2)}</span>
                  </div>

                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-700 mb-3">Shipping Address</h3>
                    <div className="space-y-3">
                      <input type="text" placeholder="Street Address *" value={shippingAddress.street}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                        className="field w-full px-4 py-2 text-sm" />
                      <div className="grid grid-cols-2 gap-3">
                        <input type="text" placeholder="City *" value={shippingAddress.city}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                          className="field px-4 py-2 text-sm" />
                        <input type="text" placeholder="State" value={shippingAddress.state}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                          className="field px-4 py-2 text-sm" />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <input type="text" placeholder="ZIP Code" value={shippingAddress.zipCode}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, zipCode: e.target.value })}
                          className="field px-4 py-2 text-sm" />
                        <input type="text" placeholder="Country *" value={shippingAddress.country}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                          className="field px-4 py-2 text-sm" />
                      </div>
                    </div>
                  </div>

                  {paypalConfigLoading ? (
                    <button
                      disabled
                      className="w-full bg-slate-300 text-white py-3 rounded-lg font-semibold text-lg cursor-not-allowed"
                    >
                      Loading PayPal...
                    </button>
                  ) : paypalClientId ? (
                    <PayPalScriptProvider
                      options={{
                        clientId: paypalClientId,
                        currency: paypalCurrency,
                        intent: "capture",
                      }}
                    >
                      <PayPalCheckoutButtons
                        cart={cart}
                        shippingAddress={shippingAddress}
                        token={token!}
                        onSuccess={finishPaidOrder}
                        validateCheckout={validateCheckout}
                      />
                    </PayPalScriptProvider>
                  ) : (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                      {paypalConfigError || "PayPal is not ready yet. Close and reopen the cart, or restart the backend after adding PayPal keys."}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {previewImage && (
        <div
          className="fixed inset-0 z-[60] bg-black bg-opacity-75 flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="bg-white rounded-xl shadow-2xl max-w-3xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b">
              <h2 className="font-semibold text-gray-800 truncate pr-4">{previewImage.name}</h2>
              <button onClick={() => setPreviewImage(null)} className="text-gray-400 hover:text-gray-600 text-3xl leading-none">×</button>
            </div>
            <div className="bg-gray-100">
              <img src={previewImage.src} alt={previewImage.name} className="w-full max-h-[75vh] object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
