import React, { useState } from 'react';
import { motion } from "framer-motion";
import { User, Mail, Camera, CheckCircle2, AlertCircle, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { cn } from "../utils/helpers";

const Profile = () => {
  const { user, updateProfile, deleteAccount } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    bio: user?.bio || "",
    location: user?.location || "",
    avatar: user?.avatar || null,
  });

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };
  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSaving(true);

    // Simulate API call
    setTimeout(() => {
      updateProfile(formData);
      setIsSaving(false);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }, 1000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Profile Header */}
      <div className="flex items-end gap-6">
        <div className="relative group">
          <div className="w-32 h-32 rounded-3xl bg-white dark:bg-slate-900 p-1 shadow-xl overflow-hidden">
            <div className="w-full h-full rounded-2xl bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-primary-600 text-4xl font-bold">
              {formData.avatar ? (
                <img
                  src={formData.avatar}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                formData.name[0]?.toUpperCase()
              )}
            </div>
          </div>
          <label className="absolute bottom-2 right-2 p-2 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 hover:scale-110 transition-transform cursor-pointer">
            <Camera className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            <input
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleImageUpload}
            />
          </label>
        </div>
        <div className="pb-4">
          <h1 className="text-2xl font-bold">{formData.name}</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            Free Member
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Navigation Sidebar */}
        <div className="space-y-2">
          {[{ name: "Personal Info", icon: User, active: true }].map((item) => (
            <button
              key={item.name}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all",
                item.active
                  ? "bg-white dark:bg-slate-900 shadow-sm text-primary-600 border border-slate-100 dark:border-slate-800"
                  : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800/50",
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </button>
          ))}
        </div>

        {/* Main Form */}
        <div className="lg:col-span-2">
          <div className="card">
            <h3 className="text-xl font-bold mb-6">Personal Information</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-500">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      className="input-field pl-10"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-500">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      className="input-field pl-10"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-500">
                  Bio
                </label>
                <textarea
                  className="input-field min-h-[100px] py-3"
                  value={formData.bio}
                  onChange={(e) =>
                    setFormData({ ...formData, bio: e.target.value })
                  }
                ></textarea>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-500">
                  Location
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className={cn(
                    "btn-primary px-8",
                    isSaving && "opacity-70 cursor-not-allowed",
                  )}
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="card border-red-100 dark:border-red-900/30 bg-red-50/30 dark:bg-red-900/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold text-red-600 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Danger Zone
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Once you delete your account, there is no going back. All your transactions and categories will be permanently removed.
            </p>
          </div>
          <button
            onClick={() => {
              if (window.confirm("ARE YOU SURE? This will permanently delete your account and ALL your financial data. This action cannot be undone.")) {
                deleteAccount();
              }
            }}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all active:scale-95 whitespace-nowrap"
          >
            <Trash2 className="w-5 h-5" />
            Delete Account
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {showToast && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-8 right-8 bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 z-[200]"
        >
          <CheckCircle2 className="w-5 h-5 text-income-400" />
          <span className="font-medium">Profile updated successfully!</span>
        </motion.div>
      )}
    </div>
  );
};

export default Profile;
