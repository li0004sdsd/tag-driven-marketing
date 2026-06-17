'use client'
import { useEffect, useState } from 'react'
import AppLayout from '@/components/Layout'
import { analyticsApi } from '@/lib/api'
import { Users, Tags, Megaphone, TrendingUp } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts'

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444']

export default function DashboardPage() {
  const [overview, setOverview] = useState<any>(null)
  const [coverage, setCoverage] = useState<any[]>([])
  const [distribution, setDistribution] = useState<any[]>([])

  useEffect(() => {
    analyticsApi.overview().then((r) => setOverview(r.data))
    analyticsApi.tagCoverage().then((r) => setCoverage(r.data.slice(0, 8)))
    analyticsApi.userTagDistribution().then((r) => setDistribution(r.data))
  }, [])

  const stats = overview
    ? [
        { label: 'Total Users', value: overview.total_users, icon: Users, color: 'bg-blue-500' },
        { label: 'Total Tags', value: overview.total_tags, icon: Tags, color: 'bg-indigo-500' },
        { label: 'Campaigns', value: overview.total_campaigns, icon: Megaphone, color: 'bg-purple-500' },
        { label: 'Tag Coverage', value: `${overview.tag_coverage_rate}%`, icon: TrendingUp, color: 'bg-emerald-500' },
      ]
    : []

  return (
    <AppLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Marketing system overview</p>
        </div>
        <div className="grid grid-cols-4 gap-6">
          {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-500">{s.label}</span>
                <div className={`w-8 h-8 ${s.color} rounded-lg flex items-center justify-center`}>
                  <s.icon className="w-4 h-4 text-white" />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{s.value}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Top Tag Coverage</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={coverage} margin={{ top: 0, right: 0, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="tag_name" tick={{ fontSize: 11 }} angle={-30} textAnchor="end" />
                <YAxis tick={{ fontSize: 11 }} unit="%" />
                <Tooltip formatter={(v: any) => [`${v}%`, 'Coverage']} />
                <Bar dataKey="coverage_rate" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-base font-semibold text-gray-900 mb-4">User Tag Distribution</h2>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={distribution}
                  dataKey="user_count"
                  nameKey="tag_count"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ tag_count, user_count }) => `${tag_count} tags: ${user_count}`}
                >
                  {distribution.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
