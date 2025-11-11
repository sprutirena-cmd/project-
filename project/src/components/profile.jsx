import React, { useState, useEffect } from "react";
import api, { changePassword, getAdminProfile, updateAdminProfile } from "../api/api";

const Profile = () => {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    photoUrl: "favicon.png",
  });
  const [loading, setLoading] = useState(true);

  // Password modal state
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // 🟢 Fetch Admin Profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getAdminProfile();
        if (data) setProfile(data);
      } catch (err) {
        console.error("Error fetching profile:", err);
        alert("Failed to fetch profile!");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // 🔹 Handle profile input changes
  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  // 🔹 Handle password input changes
  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  // 🔹 Handle photo preview
  const handlePhotoChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const fileUrl = URL.createObjectURL(e.target.files[0]);
      setProfile({ ...profile, photoUrl: fileUrl });
    }
  };

  // 🟢 Save profile
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await updateAdminProfile(profile);
      if (res?.admin) {
        setProfile(res.admin);
        alert(res.message || "Profile updated successfully!");
      } else {
        alert("Profile updated but unexpected response");
      }
    } catch (err) {
      console.error("Error updating profile:", err);
      alert(err.response?.data?.message || "Failed to update profile!");
    }
  };

  // 🟢 Change password (requires old password)
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      alert("New passwords do not match!");
      return;
    }

    try {
      const res = await changePassword(passwords.oldPassword, passwords.newPassword);
      alert(res.message || "Password changed successfully!");
      setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
      setShowPasswordModal(false);
    } catch (err) {
      console.error("Password change failed:", err);
      alert(err.response?.data?.message || "Failed to change password!");
    }
  };

  // 🟢 Reset password (admin-only)
  const handleResetPassword = async () => {
    const newPass = prompt("Enter new password for admin:");
    if (!newPass) return;

    try {
      const res = await resetPassword(newPass);
      alert(res.message || "Password reset successfully!");
    } catch (err) {
      console.error("Password reset failed:", err);
      alert(err.response?.data?.message || "Failed to reset password!");
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-full text-gray-500">
        Loading profile...
      </div>
    );

  return (
    <div className="flex flex-col items-center w-full h-full p-6 space-y-8">
      {/* Profile Card */}
      <div className="w-full max-w-3xl bg-white shadow-lg rounded-lg p-8">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-900">
          Admin Profile
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Profile Photo */}
          <div className="flex flex-col items-center">
            <img
              src={profile.photoUrl}
              alt="Profile"
              className="w-32 h-32 rounded-full mb-4 border-2 border-blue-600 object-cover"
            />
            <input type="file" accept="image/*" onChange={handlePhotoChange} />
          </div>

          {/* Name, Email, Phone */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-700 font-medium mb-1">Name</label>
              <input
                type="text"
                name="name"
                value={profile.name}
                onChange={handleChange}
                className="w-full p-3 border rounded border-gray-300 bg-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={profile.email}
                onChange={handleChange}
                className="w-full p-3 border rounded border-gray-300 bg-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-1">Phone</label>
              <input
                type="text"
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                className="w-full p-3 border rounded border-gray-300 bg-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-center">
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
            >
              Save Changes
            </button>
          </div>
        </form>

        {/* Change / Reset Password Buttons */}
        <div className="flex justify-center mt-6 space-x-4">
          <button
            className="px-6 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition"
            onClick={() => setShowPasswordModal(true)}
          >
            Change Password
          </button>
          {/* <button
            className="px-6 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition"
            onClick={handleResetPassword}
          >
            Reset Password
          </button>  */}
        </div>
      </div>

      {/* Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h2 className="text-xl font-bold mb-4">Change Password</h2>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <input
                type="password"
                placeholder="Old Password"
                name="oldPassword"
                value={passwords.oldPassword}
                onChange={handlePasswordChange}
                className="w-full p-2 border rounded"
                required
              />
              <input
                type="password"
                placeholder="New Password"
                name="newPassword"
                value={passwords.newPassword}
                onChange={handlePasswordChange}
                className="w-full p-2 border rounded"
                required
              />
              <input
                type="password"
                placeholder="Confirm Password"
                name="confirmPassword"
                value={passwords.confirmPassword}
                onChange={handlePasswordChange}
                className="w-full p-2 border rounded"
                required
              />
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  className="px-4 py-2 bg-gray-300 rounded"
                  onClick={() => setShowPasswordModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;



