import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2,
  PieChart,
  Banknote
} from 'lucide-react';
import { useTransactions } from '../context/TransactionContext';
import { formatCurrency, cn } from '../utils/helpers';

const Categories = () => {
  const { categories, addCategory, updateCategory, deleteCategory, transactions } = useTransactions();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'expense',
    budget: '',
    color: '#3b82f6',
    icon: 'Tag'
  });

  const filteredCategories = categories.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (cat = null) => {
    if (cat) {
      setEditingCategory(cat);
      setFormData({
        name: cat.name,
        type: cat.type,
        budget: cat.budget ? cat.budget.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '',
        color: cat.color,
        icon: cat.icon
      });
    } else {
      setEditingCategory(null);
      setFormData({ name: '', type: 'expense', budget: '', color: '#3b82f6', icon: 'Tag' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      budget: Number(formData.budget.toString().replace(/,/g, '')) || 0
    };

    if (editingCategory) {
      updateCategory(editingCategory.id, data);
    } else {
      addCategory(data);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this category? This will not delete associated transactions but they will lose their category association.')) {
      deleteCategory(id);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
          <p className="text-slate-500">Manage your spending categories and set monthly budgets.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="btn-primary flex items-center gap-2 justify-center"
        >
          <Plus className="w-5 h-5" />
          <span>New Category</span>
        </button>
      </div>

      {/* Search and Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-2 relative self-center">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search categories..." 
            className="input-field pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="card !p-4 flex items-center gap-4">
          <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg text-primary-600">
            <PieChart className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Categories</p>
            <p className="text-xl font-bold">{categories.length}</p>
          </div>
        </div>
        <div className="card !p-4 flex items-center gap-4">
          <div className="p-2 bg-income-100 dark:bg-income-900/30 rounded-lg text-income-600">
            <Banknote className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Monthly Budget</p>
            <p className="text-xl font-bold">{formatCurrency(categories.reduce((acc, c) => acc + (c.budget || 0), 0))}</p>
          </div>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCategories.map((cat, index) => {
          const spent = transactions
            .filter(t => t.category === cat.name && t.type === 'expense')
            .reduce((acc, t) => acc + Number(t.amount), 0);
          
          return (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card group hover:border-primary-500/50 transition-colors relative"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: cat.color }}
                  >
                    {cat.name[0]}
                  </div>
                  <div>
                    <h3 className="font-bold">{cat.name}</h3>
                    <p className="text-xs text-slate-500 uppercase tracking-wider">{cat.type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handleOpenModal(cat)}
                    className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDelete(cat.id)}
                    className="p-2 text-slate-400 hover:text-expense-600 hover:bg-expense-50 dark:hover:bg-expense-900/20 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {cat.budget > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-500">Monthly Progress</span>
                    <span className={cn(
                      spent > cat.budget ? "text-expense-600" : "text-income-600"
                    )}>
                      {Math.round((spent / cat.budget) * 100)}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full transition-all duration-500",
                        spent > cat.budget ? "bg-expense-500" : "bg-primary-500"
                      )}
                      style={{ width: `${Math.min((spent / cat.budget) * 100, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">{formatCurrency(spent)} spent</span>
                    <span className="text-slate-400">Budget: {formatCurrency(cat.budget)}</span>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-soft-lg overflow-hidden"
          >
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <h2 className="text-xl font-bold">{editingCategory ? 'Edit Category' : 'New Category'}</h2>
              
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-500">Name</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  placeholder="e.g. Travel, Gym, etc."
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-500">Type</label>
                  <select
                    className="input-field"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-500">Monthly Budget (Rs.)</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="0"
                    value={formData.budget}
                    onChange={(e) => {
                      const rawValue = e.target.value.replace(/[^\d.]/g, "");
                      const parts = rawValue.split(".");
                      if (parts.length > 2) return;
                      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
                      setFormData({ ...formData, budget: parts.join(".") });
                    }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-500">Color</label>
                <div className="flex gap-2 flex-wrap">
                  {['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b', '#22d3ee', '#1e293b'].map(color => (
                    <button
                      key={color}
                      type="button"
                      className={cn(
                        "w-8 h-8 rounded-lg transition-transform hover:scale-110",
                        formData.color === color ? "ring-2 ring-offset-2 ring-slate-400" : ""
                      )}
                      style={{ backgroundColor: color }}
                      onClick={() => setFormData({ ...formData, color })}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary">
                  {editingCategory ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Categories;
