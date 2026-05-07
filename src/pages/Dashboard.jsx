import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Plus,
  ArrowRight,
  Calendar,
  Search,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { useTransactions } from "../context/TransactionContext";
import { formatCurrency, formatDate, cn } from "../utils/helpers";
import TransactionForm from "../components/TransactionForm";

const Dashboard = () => {
  const { transactions } = useTransactions();
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Stats Calculations
  const stats = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((acc, t) => acc + Number(t.amount), 0);

    const expenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + Number(t.amount), 0);

    return {
      balance: income - expenses,
      income,
      expenses,
    };
  }, [transactions]);

  // Chart Data Preparation: Last 7 Days Trend
  const chartData = useMemo(() => {
    const last7Days = [...Array(7)]
      .map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toLocaleDateString("sv-SE");
      })
      .reverse();

    return last7Days.map((date) => {
      const dayTransactions = transactions.filter((t) => t.date === date);
      const income = dayTransactions
        .filter((t) => t.type === "income")
        .reduce((acc, t) => acc + Number(t.amount), 0);
      const expenses = dayTransactions
        .filter((t) => t.type === "expense")
        .reduce((acc, t) => acc + Number(t.amount), 0);

      return {
        name: new Date(date).toLocaleDateString("en-US", { weekday: "short" }),
        income,
        expenses,
        date,
      };
    });
  }, [transactions]);

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
          <p className="text-slate-500">
            Track your finances and manage your budget efficiently.
          </p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="btn-primary flex items-center gap-2 justify-center"
        >
          <Plus className="w-5 h-5" />
          <span>Add Transaction</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="card bg-gradient-to-br from-primary-600 to-primary-700 text-white border-none"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-white/20 rounded-lg">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded-full text-white/90">
              Total Balance
            </span>
          </div>
          <h2 className="text-3xl font-bold">
            {formatCurrency(stats.balance)}
          </h2>
          <div className="mt-4 flex items-center gap-2 text-white/80 text-sm">
            <span className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4" /> 2.5%
            </span>
            <span>from last month</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-income-50 dark:bg-income-900/20 rounded-lg">
              <TrendingUp className="w-6 h-6 text-income-600 dark:text-income-400" />
            </div>
            <span className="text-xs font-medium text-slate-500">
              Total Income
            </span>
          </div>
          <h2 className="text-3xl font-bold">{formatCurrency(stats.income)}</h2>
          <div className="mt-4 flex items-center gap-2 text-income-600 text-sm font-medium">
            +12.5%{" "}
            <span className="text-slate-400 font-normal">vs last month</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-expense-50 dark:bg-expense-900/20 rounded-lg">
              <TrendingDown className="w-6 h-6 text-expense-600 dark:text-expense-400" />
            </div>
            <span className="text-xs font-medium text-slate-500">
              Total Expenses
            </span>
          </div>
          <h2 className="text-3xl font-bold text-expense-600 dark:text-expense-400">
            {formatCurrency(stats.expenses)}
          </h2>
          <div className="mt-4 flex items-center gap-2 text-expense-600 text-sm font-medium">
            +5.2%{" "}
            <span className="text-slate-400 font-normal">vs last month</span>
          </div>
        </motion.div>
      </div>

      {/* Charts & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Main Chart: Weekly Trend */}
        <div className="card flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold">Weekly Trend</h3>
            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-income-500" />
                <span className="text-slate-500">Income</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-expense-500" />
                <span className="text-slate-500">Expenses</span>
              </div>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="currentColor"
                  strokeOpacity={0.1}
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "currentColor", opacity: 0.5 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "currentColor", opacity: 0.5 }}
                />
                <Tooltip
                  cursor={{ fill: "currentColor", fillOpacity: 0.05 }}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                    backgroundColor: "var(--tooltip-bg, #ffffff)",
                    color: "var(--tooltip-color, #1e293b)",
                  }}
                />
                <Bar
                  dataKey="income"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                  barSize={20}
                />
                <Bar
                  dataKey="expenses"
                  fill="#ef4444"
                  radius={[4, 4, 0, 0]}
                  barSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribution Pie Chart */}
        <div className="card flex flex-col">
          <h3 className="text-lg font-bold mb-6">Cash Flow Distribution</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: "Income", value: stats.income },
                    { name: "Expenses", value: stats.expenses },
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  <Cell fill="#10b981" />
                  <Cell fill="#ef4444" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold">Recent Transactions</h3>
          <button className="text-primary-600 text-sm font-bold flex items-center gap-1 hover:gap-2 transition-all">
            View All <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-400 text-sm border-b border-slate-100 dark:border-slate-800">
                <th className="pb-4 font-medium">Transaction</th>
                <th className="pb-4 font-medium">Date</th>
                <th className="pb-4 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentTransactions.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-8 text-center text-slate-500">
                    No transactions yet.
                  </td>
                </tr>
              ) : (
                recentTransactions.map((t) => (
                  <tr
                    key={t.id}
                    className="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-4 font-medium">{t.title}</td>
                    <td className="py-4 text-sm text-slate-500">
                      {formatDate(t.date)}
                    </td>
                    <td
                      className={cn(
                        "py-4 text-right font-bold",
                        t.type === "income"
                          ? "text-income-600"
                          : "text-expense-600",
                      )}
                    >
                      {t.type === "income" ? "+" : "-"}
                      {formatCurrency(t.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Modal */}
      {isFormOpen && <TransactionForm onClose={() => setIsFormOpen(false)} />}
    </div>
  );
};

export default Dashboard;
