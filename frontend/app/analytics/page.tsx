'use client'
import { useEffect, useState } from 'react'
import AppLayout from '@/components/Layout'
import { analyticsApi } from '@/lib/api'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend
} from 'recharts'

export default function AnalyticsPage() {
  const [coverage, setCoverage] = useState<any[]>([])
  const [reach, setReach] = useState<any[]>([])
  const [correlation, setCorrelation] = useState<any[]>([])
  const [overview, setOverview] = useState<any>(null)

  useEffect(() => {
    analyticsApi.tagCoverage().then((r) => setCoverage(r.data.slice(0, 10)))
    analyticsApi.campaignReach().then((r) => setReach(r.data))
    analyticsApi.tagCorrelation().then((r) => setCorrelation(r.data))
    analyticsApi.overview().then((r) => setOverview(r.data))
  }, [])

  return (
    <AppLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-500 mt-1">Tag marketing performance insights</p>
        </div>

        {overview && (
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500 mb-1">Tag Coverage Rate</p>
              <p className="text-3xl font-bold text-indigo-600">{overview.tag_coverage_rate}%</p>
              <p className="text-xs text-gray-400 mt-1">{overview.tagged_users} of {overview.total_users} users tagged</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500 mb-1">Active Campaigns</p>
              <p className="text-3xl font-bold text-green-600">{overview.active_campaigns}</p>
              <p className="text-xs text-gray-400 mt-1">of {overview.total_campaigns} total</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500 mb-1">Total Tags</p>
              <p className="text-3xl font-bold text-purple-600">{overview.total_tags}</p>
              <p className="text-xs text-gray-400 mt-1">across all categories</p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Tag Coverage Rate</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={coverage} margin={{ top: 0, right: 0, bottom: 30, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="tag_name" tick={{ fontSize: 11 }} angle={-30} textAnchor="end" />
              <YAxis tick={{ fontSize: 11 }} unit="%" />
              <Tooltip formatter={(v: any) => [`${v}%`, 'Coverage']} />
              <Bar dataKey="coverage_rate" fill="#6366f1" radius={[4, 4, 0, 0]} name="Coverage %" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Campaign Reach vs Conversions</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={reach} margin={{ top: 0, right: 30, bottom: 30, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="campaign_name" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="reach_count" fill="#6366f1" radius={[4, 4, 0, 0]} name="Reach" />
              <Bar dataKey="conversion_count" fill="#10b981" radius={[4, 4, 0, 0]} name="Conversions" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Tag-to-Conversion Correlation</h2>
          {correlation.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={correlation} margin={{ top: 0, right: 0, bottom: 30, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="tag_name" tick={{ fontSize: 11 }} angle={-30} textAnchor="end" />
                <YAxis tick={{ fontSize: 11 }} unit="%" />
                <Tooltip formatter={(v: any) => [`${v}%`, 'Conversion Rate']} />
                <Bar dataKey="conversion_correlation" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Conversion %" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-gray-400">
              Run campaigns and record conversions to see correlation data
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
