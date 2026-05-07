import React, { useState } from "react";
import { X, Calendar, Type, Tag } from "lucide-react";
import { useTransactions } from "../context/TransactionContext";

const TransactionForm = ({ onClose, initialData }) => {
  const { addTransaction, updateTransaction, categories } = useTransactions();
  const [formData, setFormData] = useState(
    initialData ? {
      ...initialData,
      amount: initialData.amount ? initialData.amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ""
    } : {
      title: "",
      amount: "",
      type: "expense",
      category: "",
      date: new Date().toLocaleDateString("sv-SE"),
    },
  );

  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = "Title is required";
    const numericAmount = Number(formData.amount.toString().replace(/,/g, ""));
    if (!formData.amount || numericAmount <= 0)
      newErrors.amount = "Valid amount is required";
    if (!formData.date) newErrors.date = "Date is required";
    if (!formData.category) newErrors.category = "Category is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      const dataToSubmit = {
        ...formData,
        amount: Number(formData.amount.toString().replace(/,/g, ""))
      };
      if (initialData) {
        updateTransaction(initialData.id, dataToSubmit);
      } else {
        addTransaction(dataToSubmit);
      }
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-100 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-soft-lg overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            {initialData ? "Edit Transaction" : "New Transaction"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Type Toggle */}
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: "expense", category: "" })}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${formData.type === "expense"
                ? "bg-white dark:bg-slate-700 text-expense-600 shadow-sm"
                : "text-slate-500"
                }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: "income", category: "" })}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${formData.type === "income"
                ? "bg-white dark:bg-slate-700 text-income-600 shadow-sm"
                : "text-slate-500"
                }`}
            >
              Income
            </button>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-500">Title</label>
            <div className="relative">
              <Type className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Rent, Groceries, Salary..."
                className={`input-field pl-10 ${errors.title ? "border-red-500 focus:ring-red-500/20" : ""}`}
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
              />
            </div>
            {errors.title && (
              <p className="text-xs text-red-500">{errors.title}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-500">
                Amount
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">Rs</span>
                <input
                  type="text"
                  placeholder="0"
                  className={`input-field pl-10 ${errors.amount ? "border-red-500 focus:ring-red-500/20" : ""}`}
                  value={formData.amount}
                  onChange={(e) => {
                    const rawValue = e.target.value.replace(/[^\d.]/g, "");
                    const parts = rawValue.split(".");
                    if (parts.length > 2) return;
                    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
                    setFormData({ ...formData, amount: parts.join(".") });
                  }}
                />
              </div>
              {errors.amount && (
                <p className="text-xs text-red-500">{errors.amount}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-500">Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="date"
                  className="input-field pl-10"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-500">Category</label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select
                className={`input-field pl-10 appearance-none ${errors.category ? "border-red-500 focus:ring-red-500/20" : ""}`}
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="" disabled>Select Category</option>
                {categories.filter(c => c.type === formData.type).map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>
            {errors.category && (
              <p className="text-xs text-red-500">{errors.category}</p>
            )}
          </div>

          <div className="pt-2">
            <button type="submit" className="btn-primary w-full py-3">
              {initialData ? "Save Changes" : "Add Transaction"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;
