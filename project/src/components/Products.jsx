import React, { useState, useEffect, useCallback } from "react";
import { Plus, Search, Edit, Trash2, Package, Filter, Eye } from "lucide-react";
import api from "../api/api.js";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [viewProduct, setViewProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [vegFilter, setVegFilter] = useState("all");

  const [formData, setFormData] = useState({
    name: "",
    price: 0,
    category: "",
    stock: 0,
    image: "",
    description: "",
    brand: "",
    isFeatured: false,
    type: "Veg", // ✅ unified with backend
  });

  const [page, setPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const limit = 50;

  const categories = ["Grocery", "Fruits", "Dairy", "Bakery", "Beverages", "Snacks"];

  // ✅ Fetch products
  const fetchProducts = useCallback(
    async (pageNumber = page, search = searchTerm, category = categoryFilter, veg = vegFilter) => {
      try {
        const params = { page: pageNumber, limit };
        if (search) params.search = search;
        if (category !== "all") params.category = category;
        if (veg !== "all") params.type = veg === "veg" ? "Veg" : "Non-Veg"; // ✅ send correct filter

        const result = await api.get(`/products/paginated`, { params });
        setProducts(result.products || []);
        setTotalProducts(result.total || 0);
      } catch (err) {
        console.error("Error fetching products:", err);
      }
    },
    [page, searchTerm, categoryFilter, vegFilter]
  );

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ✅ Add / Edit product
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        const updatedProduct = await api.put(`/products/${editingProduct._id}`, formData);
        setProducts((prev) =>
          prev.map((p) => (p._id === updatedProduct._id ? updatedProduct : p))
        );
      } else {
        await api.post("/products", formData);
        fetchProducts(page);
      }
      setShowAddForm(false);
      setEditingProduct(null);
      resetForm();
    } catch (err) {
      console.error("Error saving product:", err);
    }
  };

  const resetForm = () =>
    setFormData({
      name: "",
      price: 0,
      category: "",
      stock: 0,
      image: "",
      description: "",
      brand: "",
      isFeatured: false,
      type: "Veg",
    });

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || "",
      price: product.price || 0,
      category: product.category || "",
      stock: product.stock || 0,
      image: product.image || "",
      description: product.description || "",
      brand: product.brand || "",
      isFeatured: product.isFeatured || false,
      type: product.type || "Veg", // ✅ sync with backend
    });
    setShowAddForm(true);
  };

  const handleDelete = async (productId) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await api.delete(`/products/${productId}`);
      if (products.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        fetchProducts(page);
      }
    } catch (err) {
      console.error("Error deleting product:", err);
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalProducts / limit));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Product Management</h2>
        <button
          onClick={() => {
            setShowAddForm(true);
            setEditingProduct(null);
            resetForm();
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => {
                setPage(1);
                setSearchTerm(e.target.value);
              }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={categoryFilter}
              onChange={(e) => {
                setPage(1);
                setCategoryFilter(e.target.value);
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* ✅ Veg/Non-Veg Filter */}
          <div className="flex items-center space-x-2">
            <label className="text-gray-700 font-medium">Type:</label>
            <select
              value={vegFilter}
              onChange={(e) => {
                setPage(1);
                setVegFilter(e.target.value);
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 bg-white text-gray-900"
            >
              <option value="all">All</option>
              <option value="veg">Veg</option>
              <option value="nonveg">Non-Veg</option>
            </select>
          </div>
        </div>
      </div>

      {/* ✅ Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 place-items-center">
        {products.map((product) => (
          <div
            key={product._id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition flex flex-col w-[350px]"
          >
            {/* Image */}
            <div className="w-full h-48 bg-gray-100 overflow-hidden">
              <img
                src={
                  product.image ||
                  "https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg?auto=compress&cs=tinysrgb&w=200"
                }
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Card Content */}
            <div className="flex-1 flex flex-col justify-between p-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-900 truncate max-w-[70%]">
                    {product.name}
                  </h3>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      product.type === "Veg"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {product.type}
                  </span>
                </div>

                <p className="text-sm text-gray-600 truncate">{product.category}</p>
                <p className="text-gray-700 text-sm line-clamp-2">
                  {product.description || "No description available."}
                </p>

                <div className="flex items-center justify-between mt-3">
                  <span className="text-xl font-bold text-gray-900">₹{product.price}</span>
                  <span
                    className={`text-xs font-medium px-2 py-1 rounded-full ${
                      product.stock > 10
                        ? "bg-green-100 text-green-700"
                        : product.stock > 0
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                  </span>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex items-center gap-2 mt-4 flex-wrap justify-between">
                <button
                  onClick={() => setViewProduct(product)}
                  className="flex-1 bg-gray-100 text-gray-700 text-sm px-3 py-2 rounded-lg hover:bg-gray-200 flex items-center justify-center gap-1"
                >
                  <Eye className="w-4 h-4" />
                  View
                </button>
                <button
                  onClick={() => handleEdit(product)}
                  className="flex-1 bg-blue-50 text-blue-600 text-sm px-3 py-2 rounded-lg hover:bg-blue-100 flex items-center justify-center gap-1"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(product._id)}
                  className="flex-1 bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg hover:bg-red-100 flex items-center justify-center gap-1"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Product Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-auto">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {["name", "price", "stock", "category", "image", "description", "brand"].map(
                (field) => (
                  <div key={field}>
                    <label className="block text-sm font-medium text-gray-700">
                      {field.charAt(0).toUpperCase() + field.slice(1)}
                    </label>
                    {field === "category" ? (
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                      >
                        <option value="">Select Category</option>
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    ) : field === "description" ? (
                      <textarea
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({ ...formData, description: e.target.value })
                        }
                        className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                        rows="3"
                      />
                    ) : (
                      <input
                        type={field === "price" || field === "stock" ? "number" : "text"}
                        value={formData[field]}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            [field]:
                              field === "price" || field === "stock"
                                ? Number(e.target.value)
                                : e.target.value,
                          })
                        }
                        className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                      />
                    )}
                  </div>
                )
              )}

              {/* ✅ Veg/Non-Veg Dropdown */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 bg-white text-gray-900"
                >
                  <option value="Veg">Veg</option>
                  <option value="Non-Veg">Non-Veg</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 sticky bottom-0 bg-white p-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingProduct(null);
                  }}
                  className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {editingProduct ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Product Modal */}
      {viewProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-auto">
          <div className="bg-white rounded-xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-xl font-semibold text-gray-900">{viewProduct.name}</h3>
              <button
                onClick={() => setViewProduct(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-4">
              <img
                src={
                  viewProduct.image ||
                  "https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg?auto=compress&cs=tinysrgb&w=200"
                }
                alt={viewProduct.name}
                className="w-full h-64 object-cover rounded-lg"
              />
              <p className="text-gray-700">{viewProduct.description}</p>
              <p>
                <strong>Price:</strong> ₹{viewProduct.price}
              </p>
              <p>
                <strong>Category:</strong> {viewProduct.category}
              </p>
              <p>
                <strong>Stock:</strong> {viewProduct.stock}
              </p>
              <p>
                <strong>Type:</strong> {viewProduct.type}
              </p>
              <p>
                <strong>Brand:</strong> {viewProduct.brand || "N/A"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;

