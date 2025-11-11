import React, { useState, useEffect } from 'react';
import {
  Plus, Tag, Calendar, Percent, Users, Edit, Trash2, ToggleLeft, ToggleRight
} from 'lucide-react';
import api from '../api/api';

const Coupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);

  const [formData, setFormData] = useState({
    code: '',
    discount: 0,
    minAmount: 0,
    expiryDate: new Date(),
    isActive: true,
    usageLimit: 100,
    usedCount: 0
  });

  const fetchCoupons = async () => {
    try {
      const res = await api.get('/coupons');
      setCoupons(res);
    } catch (err) {
      console.error('Error fetching coupons:', err);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const resetForm = () => {
    setFormData({
      code: '',
      discount: 0,
      minAmount: 0,
      expiryDate: new Date(),
      isActive: true,
      usageLimit: 100,
      usedCount: 0
    });
    setEditingCoupon(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        expiryDate: formData.expiryDate instanceof Date
          ? formData.expiryDate.toISOString()
          : new Date(formData.expiryDate).toISOString()
      };

      if (editingCoupon) {
        const updatedCoupon = await api.put(`/coupons/${editingCoupon._id}`, payload);
        setCoupons(coupons.map(c => c._id === editingCoupon._id ? updatedCoupon : c));
      } else {
        const newCoupon = await api.post('/coupons', payload);
        setCoupons(prev => [newCoupon, ...prev]);
      }
    } catch (err) {
      console.error('Error saving coupon:', err);
    }
    resetForm();
    setShowAddForm(false);
  };

  const handleEdit = (coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code || '',
      discount: coupon.discount || 0,
      minAmount: coupon.minAmount || 0,
      expiryDate: coupon.expiryDate ? new Date(coupon.expiryDate) : new Date(),
      isActive: typeof coupon.isActive === 'boolean' ? coupon.isActive : true,
      usageLimit: coupon.usageLimit || 100,
      usedCount: coupon.usedCount || 0
    });
    setShowAddForm(true);
  };

  const handleDelete = async (couponId) => {
    if (!window.confirm('Are you sure you want to delete this coupon?')) return;
    try {
      await api.delete(`/coupons/${couponId}`);
      setCoupons(coupons.filter(c => c._id !== couponId));
    } catch (err) {
      console.error('Error deleting coupon:', err);
    }
  };

  const handleToggleStatus = async (couponId) => {
    try {
      const coupon = coupons.find(c => c._id === couponId);
      if (!coupon) return;
      const updatedCoupon = await api.put(`/coupons/${couponId}`, { isActive: !coupon.isActive });
      setCoupons(coupons.map(c => c._id === couponId ? updatedCoupon : c));
    } catch (err) {
      console.error('Error toggling status:', err);
    }
  };

  const isExpired = (date) => date ? new Date(date) < new Date() : false;

  const getExpiryInputValue = () => {
    if (!formData.expiryDate) return '';
    return (formData.expiryDate instanceof Date
      ? formData.expiryDate
      : new Date(formData.expiryDate)
    ).toISOString().split('T')[0];
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Coupon Management</h2>
        <button
          onClick={() => { resetForm(); setShowAddForm(true); }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Create Coupon</span>
        </button>
      </div>

      {/* Coupons Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {coupons.map((coupon) => {
          const expired = isExpired(coupon.expiryDate);
          const usageLimit = coupon.usageLimit || 1;
          const usedCount = coupon.usedCount || 0;
          const usagePercentage = (usedCount / usageLimit) * 100;

          return (
            <div key={coupon._id} className="bg-white rounded-xl shadow p-5 flex flex-col justify-between hover:shadow-md transition">
              {/* Top: Code & Status */}
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-bold truncate">{coupon.code}</h3>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium 
                  ${expired ? 'bg-red-100 text-red-800' : coupon.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                  {expired ? 'Expired' : coupon.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              {/* Details */}
              <div className="flex justify-between text-sm text-gray-600 mb-3">
                <span>{coupon.discount}% off</span>
                <span>Min ₹{coupon.minAmount}</span>
                <span>{usedCount}/{usageLimit} used</span>
              </div>

              {/* Expiry & Usage */}
              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-1">Expires: {coupon.expiryDate ? new Date(coupon.expiryDate).toLocaleDateString() : '—'}</p>
                <div className="w-full h-2 bg-gray-200 rounded-full">
                  <div
                    className={`h-2 rounded-full ${usagePercentage >= 100 ? 'bg-red-500' : 'bg-purple-600'}`}
                    style={{ width: `${Math.min(isNaN(usagePercentage) ? 0 : usagePercentage, 100)}%` }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-2">
                <button onClick={() => handleToggleStatus(coupon._id)}
                  className={`p-2 rounded-lg ${coupon.isActive ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-50'}`}>
                  {coupon.isActive ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                </button>
                <button onClick={() => handleEdit(coupon)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit className="w-5 h-5" /></button>
                <button onClick={() => handleDelete(coupon._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-5 h-5" /></button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Coupon Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 sm:p-6 z-50">
          <div className="bg-white rounded-xl max-w-md sm:max-w-lg w-full">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-xl font-semibold">{editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}</h3>
              <button onClick={() => { setShowAddForm(false); resetForm(); }}>✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 bg-white rounded-lg shadow-md">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Coupon Code</label>
                <input
                  type="text"
                  value={formData.code}
                  required
                  onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="SAVE10"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">Discount (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formData.discount}
                    required
                    onChange={e => setFormData({ ...formData, discount: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">Minimum Amount</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.minAmount}
                    required
                    onChange={e => setFormData({ ...formData, minAmount: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Usage Limit</label>
                <input
                  type="number"
                  min="1"
                  value={formData.usageLimit}
                  required
                  onChange={e => setFormData({ ...formData, usageLimit: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Expiry Date</label>
                <input
                  type="date"
                  value={getExpiryInputValue()}
                  required
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => setFormData({ ...formData, expiryDate: new Date(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
                  className="h-4 w-4 accent-white text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label className="text-sm font-medium text-gray-700">Active</label>
              </div>

              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowAddForm(false); resetForm(); }}
                  className="flex-1 bg-gray-100 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  {editingCoupon ? 'Update Coupon' : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Coupons;










