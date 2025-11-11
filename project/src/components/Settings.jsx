import React, { useState, useEffect } from "react";
import { Store, Save, Upload, Edit2 } from "lucide-react";
import api, { getSettings, updateSettings } from "../api/api"; // Axios instance + helpers

const Settings = ({ darkMode }) => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingHours, setEditingHours] = useState(false);
  const [tempHours, setTempHours] = useState([]);

  // ---------------- FETCH SETTINGS ----------------
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await getSettings(); // full object
        if (data && data.store) {
          setSettings(data);
          setTempHours(data.store.businessHours || []);
        } else {
          // Fallback defaults
          const defaultStore = {
            store: {
              name: "Market N Basket mart",
              contact: "+91 9876543210",
              email: "marketnbasket@gmail.com",
              address: "123 Commerce Street, Business District, Mumbai, Maharashtra - 400001",
              logo: "https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg?auto=compress&cs=tinysrgb&w=200",
              businessHours: ["Mon-Fri 9:00-18:00", "Sat 10:00-16:00", "Sun Closed"],
            },
            minOrderAmount: 300,
            isMinOrderEnabled: true,
          };
          setSettings(defaultStore);
          setTempHours(defaultStore.store.businessHours);
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  if (loading) return <div className="p-6 text-gray-500">Loading settings...</div>;
  if (!settings) return <div className="p-6 text-gray-500">No settings found</div>;

  // ---------------- HANDLE SUBMIT ----------------
  const handleStoreSubmit = async (e) => {
    e.preventDefault();
    try {
      const updatedSettings = {
        ...settings,
        store: { ...settings.store, businessHours: tempHours },
        minOrderAmount: Number(settings.minOrderAmount ?? 300),
        isMinOrderEnabled: !!settings.isMinOrderEnabled,
      };
      const savedData = await updateSettings(updatedSettings);
      alert("Store settings saved successfully!");
      setSettings(savedData); // update state with saved data
      setTempHours(savedData.store.businessHours || []);
      setEditingHours(false);
    } catch (err) {
      console.error("Error saving settings:", err);
      alert("Error saving settings");
    }
  };

  // ---------------- HANDLE LOGO UPLOAD ----------------
  const handleLogoUpload = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = (e) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          setSettings({ ...settings, store: { ...settings.store, logo: ev.target.result } });
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  // ---------------- STYLING ----------------
  const cardClass = `rounded-xl shadow-lg p-6 border w-full max-w-xl ${
    darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-200 text-gray-900"
  }`;
  const labelClass = `block text-sm font-medium mb-2 ${darkMode ? "text-gray-300" : "text-gray-700"}`;
  const headingClass = `text-lg font-semibold mb-4 ${darkMode ? "text-white" : "text-gray-900"}`;

  // ---------------- RENDER ----------------
  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-6">
      <div className={cardClass}>
        <div className="flex items-center space-x-3 mb-4">
          <Store className="w-6 h-6 text-blue-600" />
          <h3 className={headingClass}>Store Information</h3>
        </div>

        <form onSubmit={handleStoreSubmit} className="space-y-6">
          {/* Store Name */}
          <div>
            <label className={labelClass}>Store Name</label>
            <input
              type="text"
              value={settings.store.name}
              onChange={(e) =>
                setSettings({ ...settings, store: { ...settings.store, name: e.target.value } })
              }
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                darkMode ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-900"
              }`}
            />
          </div>

          {/* Contact Number */}
          <div>
            <label className={labelClass}>Contact Number</label>
            <input
              type="tel"
              value={settings.store.contact}
              onChange={(e) =>
                setSettings({ ...settings, store: { ...settings.store, contact: e.target.value } })
              }
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                darkMode ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-900"
              }`}
            />
          </div>

          {/* Email Address */}
          <div>
            <label className={labelClass}>Email Address</label>
            <input
              type="email"
              value={settings.store.email}
              onChange={(e) =>
                setSettings({ ...settings, store: { ...settings.store, email: e.target.value } })
              }
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                darkMode ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-900"
              }`}
            />
          </div>

          {/* Store Address */}
          <div>
            <label className={labelClass}>Store Address</label>
            <textarea
              value={settings.store.address}
              onChange={(e) =>
                setSettings({ ...settings, store: { ...settings.store, address: e.target.value } })
              }
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                darkMode ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-900"
              }`}
              rows={3}
            />
          </div>

          {/* Store Logo */}
          <div>
            <label className={labelClass}>Store Logo</label>
            <div className="flex items-center space-x-4">
              <img
                src={settings.store.logo}
                alt="Store Logo"
                className="w-16 h-16 object-cover rounded-lg border border-gray-300"
              />
              <button
                type="button"
                onClick={handleLogoUpload}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center space-x-2 hover:bg-blue-700 transition duration-200"
              >
                <Upload className="w-4 h-4" />
                <span>Upload</span>
              </button>
            </div>
          </div>

          {/* Business Hours */}
          <div>
            <label className={labelClass}>Business Hours</label>
            <div className="flex flex-wrap gap-2 items-center">
              {editingHours
                ? tempHours.map((hour, idx) => (
                    <input
                      key={idx}
                      type="text"
                      value={hour}
                      onChange={(e) => {
                        const newHours = [...tempHours];
                        newHours[idx] = e.target.value;
                        setTempHours(newHours);
                      }}
                      className={`px-3 py-1 border rounded-lg w-full sm:w-auto text-sm focus:ring-2 focus:ring-blue-500 ${
                        darkMode ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-900"
                      }`}
                    />
                  ))
                : settings.store.businessHours.map((hour, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 bg-white text-blue-600 rounded-lg border border-gray-300 text-sm"
                    >
                      {hour}
                    </span>
                  ))}

              <button
                type="button"
                onClick={() => setEditingHours(!editingHours)}
                className="px-3 py-1 rounded-lg flex items-center space-x-1 bg-white text-gray-800 hover:bg-gray-200 transition duration-200"
              >
                <Edit2 className="w-4 h-4" />
                <span>{editingHours ? "Done" : "Edit"}</span>
              </button>
            </div>
          </div>

          {/* Minimum Order Section */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 mt-4">
            <label className={`block text-sm font-medium mb-2 ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
              Minimum Order
            </label>

            <div className="flex flex-wrap items-center gap-6">
              {/* Enabled Checkbox */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={!!settings.isMinOrderEnabled}
                  onChange={(e) => setSettings({ ...settings, isMinOrderEnabled: e.target.checked })}
                  className="h-4 w-4 rounded border bg-white checked:bg-blue-600 focus:ring-2 focus:ring-blue-500"
                />
                <span className={`text-sm font-medium ${darkMode ? "text-gray-300" : "text-gray-700"}`}>Enabled</span>
              </div>

              {/* Minimum Amount Input */}
              <div className="flex flex-col">
                <label className={`text-sm font-medium mb-1 ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                  Minimum Amount (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={settings.minOrderAmount ?? 300}
                  onChange={(e) => setSettings({ ...settings, minOrderAmount: Number(e.target.value) })}
                  className="px-3 py-2 border rounded-lg w-40 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white border-gray-300 text-gray-900 placeholder-gray-500"
                  style={{
                    MozAppearance: "textfield", /* Firefox */
                  }}
                />
                <p className={`text-xs mt-1 ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                  Customers cannot place orders below this amount.
                </p>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="pt-4">
            <button
              type="submit"
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg flex items-center justify-center space-x-2 hover:bg-green-700 transition duration-200"
            >
              <Save className="w-4 h-4" />
              <span>Save Settings</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;
