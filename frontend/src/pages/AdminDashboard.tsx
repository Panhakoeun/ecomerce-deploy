/* eslint-disable */
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../utils/api";

interface UserItem {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number | string;
  stock: number;
  category: string;
  image: string;
  seller?: { name: string; email: string };
}

interface OrderProduct {
  name: string;
  image: string;
  price: number | string;
  OrderItem?: { quantity: number; price: number | string };
}

interface Order {
  id: string;
  buyer: { name: string; email: string };
  totalAmount: number | string;
  status: string;
  createdAt: string;
  products: OrderProduct[];
}

interface Stats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
}

const emptyForm = { name: "", description: "", price: "", stock: "", category: "", image: "" };

export default function AdminDashboard() {
  const { user, token, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"stats" | "users" | "products" | "orders">("stats");
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tabLoading, setTabLoading] = useState(false);

  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState(emptyForm);
  const [formLoading, setFormLoading] = useState(false);

  const fetchStats = useCallback(async () => {
    setTabLoading(true);
    try {
      const data = await api.get("/admin/stats", token!);
      setStats(data);
    } catch (e) {
      console.error(e);
    } finally {
      setTabLoading(false);
    }
  }, [token]);

  const fetchUsers = useCallback(async () => {
    setTabLoading(true);
    try {
      const data = await api.get("/admin/users", token!);
      setUsers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setTabLoading(false);
    }
  }, [token]);

  const fetchProducts = useCallback(async () => {
    setTabLoading(true);
    try {
      const data = await api.get("/admin/products", token!);
      setProducts(data);
    } catch (e) {
      console.error(e);
    } finally {
      setTabLoading(false);
    }
  }, [token]);

  const fetchOrders = useCallback(async () => {
    setTabLoading(true);
    try {
      const data = await api.get("/admin/orders", token!);
      setOrders(data);
    } catch (e) {
      console.error(e);
    } finally {
      setTabLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (activeTab === "stats") fetchStats();
    else if (activeTab === "users") fetchUsers();
    else if (activeTab === "products") fetchProducts();
    else if (activeTab === "orders") fetchOrders();
  }, [activeTab]);

  const handleDeleteUser = async (id: string) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await api.delete(`/admin/users/${id}`, token!);
      setUsers((u) => u.filter((x) => x.id !== id));
    } catch (e: any) {
      alert(e.message || "Failed to delete user");
    }
  };

  const handleUpdateUserRole = async (id: string, role: string) => {
    try {
      await api.put(`/admin/users/${id}/role`, { role }, token!);
      setUsers((u) => u.map((x) => (x.id === id ? { ...x, role: role as "user" | "admin" } : x)));
    } catch (e: any) {
      alert(e.message || "Failed to update role");
      fetchUsers();
    }
  };

  const handleUpdateOrderStatus = async (id: string, status: string) => {
    try {
      await api.put(`/orders/${id}/status`, { status }, token!);
      setOrders((o) => o.map((x) => (x.id === id ? { ...x, status } : x)));
    } catch (e: any) {
      alert(e.message || "Failed to update order status");
    }
  };

  const openAddForm = () => {
    setEditingProduct(null);
    setProductForm(emptyForm);
    setShowProductForm(true);
  };

  const openEditForm = (p: Product) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      stock: String(p.stock),
      category: p.category,
      image: p.image || "",
    });
    setShowProductForm(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const payload = {
        name: productForm.name,
        description: productForm.description,
        price: parseFloat(productForm.price),
        stock: parseInt(productForm.stock),
        category: productForm.category,
        image: productForm.image,
      };
      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, payload, token!);
      } else {
        await api.post("/products", payload, token!);
      }
      setShowProductForm(false);
      setEditingProduct(null);
      setProductForm(emptyForm);
      fetchProducts();
    } catch (e: any) {
      alert(e.message || "Failed to save product");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${id}`, token!);
      setProducts((p) => p.filter((x) => x.id !== id));
    } catch (e: any) {
      alert(e.message || "Failed to delete product");
    }
  };

  const tabs = [
    { key: "stats", label: "Statistics", icon: "📊" },
    { key: "users", label: "Users", icon: "👥" },
    { key: "products", label: "Products", icon: "📦" },
    { key: "orders", label: "Orders", icon: "🛒" },
  ] as const;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-800">⚙️ Admin Dashboard</h1>
            <div className="flex items-center gap-4">
              <span className="text-gray-600 hidden sm:inline">
                <span className="bg-purple-100 text-purple-800 text-xs font-medium px-2 py-1 rounded-full mr-2">Admin</span>
                {user?.name}
              </span>
              <button onClick={logout} className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition text-sm">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-6 py-3 rounded-lg font-medium transition ${
                activeTab === tab.key ? "bg-blue-600 text-white shadow-md" : "bg-white text-gray-600 hover:bg-gray-100 shadow-sm"
              }`}
            >
              <span className="mr-2">{tab.icon}</span>{tab.label}
            </button>
          ))}
        </div>

        {/* Loading spinner */}
        {tabLoading && (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {/* Stats Tab */}
        {!tabLoading && activeTab === "stats" && (
          <div>
            {stats ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                {[
                  { label: "Total Users", value: stats.totalUsers, color: "blue", icon: "👥" },
                  { label: "Total Products", value: stats.totalProducts, color: "green", icon: "📦" },
                  { label: "Total Orders", value: stats.totalOrders, color: "purple", icon: "🛒" },
                  { label: "Pending Orders", value: stats.pendingOrders, color: "yellow", icon: "⏳" },
                  { label: "Total Revenue", value: `$${Number(stats.totalRevenue).toFixed(2)}`, color: "emerald", icon: "💰" },
                ].map((stat, idx) => (
                  <div key={idx} className="bg-white rounded-xl shadow-md p-6 border-t-4 border-blue-500">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">{stat.icon}</span>
                    </div>
                    <p className="text-gray-500 text-sm font-medium uppercase tracking-wider">{stat.label}</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">{stat.value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 text-gray-500">No stats available.</div>
            )}
          </div>
        )}

        {/* Users Tab */}
        {!tabLoading && activeTab === "users" && (
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">User Management</h2>
              <span className="text-sm text-gray-500">{users.length} users</span>
            </div>
            {users.length === 0 ? (
              <div className="text-center py-16 text-gray-500">No users found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      {["Name", "Email", "Role", "Actions"].map((h) => (
                        <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-gray-900">{u.name}</td>
                        <td className="px-6 py-4 text-gray-600">{u.email}</td>
                        <td className="px-6 py-4">
                          <select
                            value={u.role}
                            onChange={(e) => handleUpdateUserRole(u.id, e.target.value)}
                            disabled={u.id === user?.id}
                            className={`px-3 py-1 rounded-full text-sm font-medium border cursor-pointer ${
                              u.role === "admin" ? "bg-purple-100 text-purple-800 border-purple-200" : "bg-blue-100 text-blue-800 border-blue-200"
                            } disabled:opacity-60 disabled:cursor-not-allowed`}
                          >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            disabled={u.id === user?.id}
                            className="text-red-600 hover:text-red-800 font-medium text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Products Tab */}
        {!tabLoading && activeTab === "products" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">Product Management</h2>
              <button onClick={openAddForm} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-medium">
                + Add Product
              </button>
            </div>
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              {products.length === 0 ? (
                <div className="text-center py-16 text-gray-500">No products yet. Add one!</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        {["Product", "Price", "Stock", "Category", "Actions"].map((h) => (
                          <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              {p.image && (
                                <img src={p.image} alt={p.name} className="w-10 h-10 object-cover rounded"
                                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                              )}
                              <span className="font-medium text-gray-900">{p.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-600">${Number(p.price).toFixed(2)}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              p.stock > 10 ? "bg-green-100 text-green-800" : p.stock > 0 ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"
                            }`}>
                              {p.stock} in stock
                            </span>
                          </td>
                          <td className="px-6 py-4 text-gray-600">{p.category}</td>
                          <td className="px-6 py-4 flex gap-3">
                            <button onClick={() => openEditForm(p)} className="text-blue-600 hover:text-blue-800 font-medium text-sm">Edit</button>
                            <button onClick={() => handleDeleteProduct(p.id)} className="text-red-600 hover:text-red-800 font-medium text-sm">Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {!tabLoading && activeTab === "orders" && (
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">Order Management</h2>
              <span className="text-sm text-gray-500">{orders.length} orders</span>
            </div>
            {orders.length === 0 ? (
              <div className="text-center py-16 text-gray-500">No orders yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      {["Order ID", "Buyer", "Items", "Total", "Status", "Date"].map((h) => (
                        <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-mono text-sm text-gray-600">#{order.id.slice(-8).toUpperCase()}</td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{order.buyer?.name}</div>
                          <div className="text-xs text-gray-500">{order.buyer?.email}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {order.products?.map((p, i) => (
                            <div key={i}>{p.name} × {p.OrderItem?.quantity ?? 1}</div>
                          ))}
                        </td>
                        <td className="px-6 py-4 font-semibold text-gray-900">${Number(order.totalAmount).toFixed(2)}</td>
                        <td className="px-6 py-4">
                          <select
                            value={order.status}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                            className={`px-3 py-1 rounded-full text-sm font-medium border cursor-pointer ${
                              order.status === "delivered" ? "bg-green-100 text-green-800 border-green-200"
                              : order.status === "cancelled" ? "bg-red-100 text-red-800 border-red-200"
                              : order.status === "shipped" ? "bg-purple-100 text-purple-800 border-purple-200"
                              : order.status === "processing" ? "bg-blue-100 text-blue-800 border-blue-200"
                              : "bg-yellow-100 text-yellow-800 border-yellow-200"
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 text-gray-600 text-sm">{new Date(order.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Product Form Modal */}
      {showProductForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">{editingProduct ? "Edit Product" : "Add Product"}</h2>
                <button onClick={() => setShowProductForm(false)} className="text-gray-400 hover:text-gray-600 text-3xl leading-none">×</button>
              </div>
              <form onSubmit={handleProductSubmit}>
                {[
                  { label: "Product Name", key: "name", type: "text", required: true },
                  { label: "Category", key: "category", type: "text", required: true },
                  { label: "Image URL (optional)", key: "image", type: "text", required: false, placeholder: "https://..." },
                ].map(({ label, key, type, required, placeholder }) => (
                  <div key={key} className="mb-4">
                    <label className="block text-gray-700 mb-2 font-medium">{label}</label>
                    <input
                      type={type}
                      value={(productForm as any)[key]}
                      onChange={(e) => setProductForm({ ...productForm, [key]: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required={required}
                      placeholder={placeholder}
                    />
                  </div>
                ))}
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2 font-medium">Description</label>
                  <textarea
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-gray-700 mb-2 font-medium">Price ($)</label>
                    <input
                      type="number" step="0.01" min="0"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2 font-medium">Stock</label>
                    <input
                      type="number" min="0"
                      value={productForm.stock}
                      onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={formLoading}
                    className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50"
                  >
                    {formLoading ? "Saving..." : editingProduct ? "Update Product" : "Create Product"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
