'use client'

import { useEffect, useState } from 'react'
import { api, SystemStats } from '@/lib/supabase'
import DashboardLayout from '@/components/DashboardLayout'
import { 
  UsersIcon, 
  BanknotesIcon, 
  CurrencyDollarIcon,
  DocumentTextIcon,
  TrendingUpIcon,
  ClockIcon
} from '@heroicons/react/24/outline'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

export default function DashboardPage() {
  const [stats, setStats] = useState<SystemStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [recentTransactions, setRecentTransactions] = useState<any[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, transactionsData] = await Promise.all([
          api.getSystemStats(),
          api.getTransactionHistory(undefined, 5)
        ])
        
        setStats(statsData)
        setRecentTransactions(transactionsData)
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cacao-600"></div>
        </div>
      </DashboardLayout>
    )
  }

  const statCards = [
    {
      name: 'Total Members',
      value: stats?.total_members_count || 0,
      icon: UsersIcon,
      color: 'bg-blue-500',
      change: '+12%',
      changeType: 'positive'
    },
    {
      name: 'Active Members',
      value: stats?.active_members_count || 0,
      icon: TrendingUpIcon,
      color: 'bg-forest-500',
      change: '+5%',
      changeType: 'positive'
    },
    {
      name: 'KP in Circulation',
      value: `${(stats?.total_kp_circulation || 0).toFixed(2)} KP`,
      icon: BanknotesIcon,
      color: 'bg-cacao-500',
      change: '+8%',
      changeType: 'positive'
    },
    {
      name: 'Total Value',
      value: `₱${(stats?.total_peso_value || 0).toLocaleString()}`,
      icon: CurrencyDollarIcon,
      color: 'bg-peso-500',
      change: '+15%',
      changeType: 'positive'
    },
    {
      name: 'Total Transactions',
      value: stats?.total_transactions_count || 0,
      icon: DocumentTextIcon,
      color: 'bg-purple-500',
      change: '+23%',
      changeType: 'positive'
    },
    {
      name: 'Recent Activity',
      value: `${stats?.recent_transactions_count || 0} this week`,
      icon: ClockIcon,
      color: 'bg-indigo-500',
      change: '+18%',
      changeType: 'positive'
    }
  ]

  // Sample data for charts
  const transactionTypeData = [
    { name: 'MINT', value: 45, color: '#22c55e' },
    { name: 'PURCHASE', value: 35, color: '#f59e0b' },
    { name: 'ADJUST', value: 20, color: '#ef4444' }
  ]

  const weeklyData = [
    { name: 'Mon', transactions: 12, kp: 45.5 },
    { name: 'Tue', transactions: 19, kp: 67.2 },
    { name: 'Wed', transactions: 8, kp: 23.1 },
    { name: 'Thu', transactions: 15, kp: 52.8 },
    { name: 'Fri', transactions: 22, kp: 78.9 },
    { name: 'Sat', transactions: 18, kp: 61.4 },
    { name: 'Sun', transactions: 9, kp: 28.7 }
  ]

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Dashboard Overview</h2>
          <p className="text-gray-600">Monitor your cooperative's Kakaw Points system</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {statCards.map((stat) => (
            <div key={stat.name} className="stat-card">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className={`font-medium ${
                  stat.changeType === 'positive' ? 'text-forest-600' : 'text-red-600'
                }`}>
                  {stat.change}
                </span>
                <span className="text-gray-500 ml-1">from last month</span>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly Activity Chart */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Activity</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="transactions" fill="#a18072" name="Transactions" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Transaction Types Pie Chart */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Transaction Types</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={transactionTypeData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {transactionTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Transactions</h3>
            <a href="/dashboard/transactions" className="text-cacao-600 hover:text-cacao-700 text-sm font-medium">
              View all →
            </a>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Member
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {transaction.member_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        transaction.type === 'MINT' ? 'bg-forest-100 text-forest-800' :
                        transaction.type === 'PURCHASE' ? 'bg-peso-100 text-peso-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {transaction.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {transaction.kp_amount > 0 ? '+' : ''}{transaction.kp_amount} KP
                      <div className="text-xs text-gray-500">
                        ₱{transaction.peso_equiv.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(transaction.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
