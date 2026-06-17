'use client'
import { useEffect, useState } from 'react'
import AppLayout from '@/components/Layout'
import { campaignApi, tagApi } from '@/lib/api'
import { Plus, Play, Trash2, TrendingUp, Users } from 'lucide-react'

type TagCondition = { tag_id: number; operator: 'AND' | 'OR' | 'NOT' }

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<any[]>([])
  const [tags, setTags] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    name: '',
    description: '',
    targeting_logic: 'AND',
    tag_conditions: [] as TagCondition[],
  })

  const load = () => {
    campaignApi.list().then((r) => setCampaigns(r.data))
    tagApi.getTags().then((r) => setTags(r.data))
  }

  useEffect(() => { load() }, [])

  const addCondition = () => {
    setForm({ ...form, tag_conditions: [...form.tag_conditions, { tag_id: 0, operator: 'AND' }] })
  }

  const updateCondition = (i: number, field: string, value: any) => {
    const conds = [...form.tag_conditions]
    conds[i] = { ...conds[i], [field]: value }
    setForm({ ...form, tag_conditions: conds })
  }

  const removeCondition = (i: number) => {
    setForm({ ...form, tag_conditions: form.tag_conditions.filter((_, idx) => idx !== i) })
  }

  const createCampaign = async (e: React.FormEvent) => {
    e.preventDefault()
    await campaignApi.create({ ...form, tag_conditions: form.tag_conditions.map((c) => ({ ...c, tag_id: Number(c.tag_id) })) })
    setForm({ name: '', description: '', targeting_logic: 'AND', tag_conditions: [] })
    setShowForm(false)
    load()
  }

  const activate = async (id: number) => {
    await campaignApi.activate(id)
    load()
  }

  const deleteCampaign = async (id: number) => {
    await campaignApi.delete(id)
    load()
  }

  const simulate = async (id: number) => {
    await campaignApi.convert(id)
    load()
  }

  const statusColor = (status: string) => {
    if (status === 'active') return 'bg-green-100 text-green-700'
    if (status === 'draft') return 'bg-yellow-100 text-yellow-700'
    return 'bg-gray-100 text-gray-500'
  }

  const getTagName = (id: number) => tags.find((t) => t.id === id)?.name || `Tag ${id}`

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Campaigns</h1>
            <p className="text-gray-500 mt-1">Create tag-targeted marketing campaigns</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
          >
            <Plus className="w-4 h-4" /> New Campaign
          </button>
        </div>

        {showForm && (
          <form onSubmit={createCampaign} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
            <h3 className="font-semibold text-gray-900">Create Campaign</h3>
            <div className="grid grid-cols-2 gap-4">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Campaign name" className="border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              <select value={form.targeting_logic} onChange={(e) => setForm({ ...form, targeting_logic: e.target.value })}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option value="AND">AND logic (all tags required)</option>
                <option value="OR">OR logic (any tag matches)</option>
              </select>
            </div>
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Description (optional)" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">Tag Conditions</label>
                <button type="button" onClick={addCondition} className="text-sm text-indigo-600 hover:underline">+ Add condition</button>
              </div>
              {form.tag_conditions.map((cond, i) => (
                <div key={i} className="flex items-center gap-3 bg-gray-50 rounded-lg p-3">
                  <select value={cond.operator} onChange={(e) => updateCondition(i, 'operator', e.target.value)}
                    className="border border-gray-300 rounded px-2 py-1 text-sm w-24">
                    <option value="AND">AND</option>
                    <option value="OR">OR</option>
                    <option value="NOT">NOT</option>
                  </select>
                  <select value={cond.tag_id} onChange={(e) => updateCondition(i, 'tag_id', Number(e.target.value))}
                    className="border border-gray-300 rounded px-2 py-1 text-sm flex-1">
                    <option value={0}>Select tag</option>
                    {tags.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                  <button type="button" onClick={() => removeCondition(i)} className="text-gray-400 hover:text-red-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm">Create Campaign</button>
              <button type="button" onClick={() => setShowForm(false)} className="border border-gray-300 px-4 py-2 rounded-lg text-sm">Cancel</button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 gap-4">
          {campaigns.map((c) => (
            <div key={c.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-gray-900">{c.name}</h3>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor(c.status)}`}>{c.status}</span>
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-700">{c.targeting_logic}</span>
                  </div>
                  {c.description && <p className="text-sm text-gray-500 mb-3">{c.description}</p>}
                  <div className="flex items-center gap-6 text-sm text-gray-500">
                    <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {c.reach_count} reached</span>
                    <span className="flex items-center gap-1"><TrendingUp className="w-4 h-4" /> {c.conversion_count} conversions ({(c.conversion_rate * 100).toFixed(1)}%)</span>
                  </div>
                  {(() => {
                    try {
                      const conds = JSON.parse(c.tag_conditions)
                      return (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {conds.map((cond: any, i: number) => (
                            <span key={i} className="inline-flex items-center gap-1 text-xs bg-gray-100 rounded px-2 py-1">
                              <span className="font-medium text-indigo-600">{cond.operator}</span>
                              {getTagName(cond.tag_id)}
                            </span>
                          ))}
                        </div>
                      )
                    } catch { return null }
                  })()}
                </div>
                <div className="flex items-center gap-2 ml-4">
                  {c.status === 'draft' && (
                    <button onClick={() => activate(c.id)} className="flex items-center gap-1 bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-green-700">
                      <Play className="w-3 h-3" /> Activate
                    </button>
                  )}
                  {c.status === 'active' && (
                    <button onClick={() => simulate(c.id)} className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-700">
                      <TrendingUp className="w-3 h-3" /> +Conversion
                    </button>
                  )}
                  <button onClick={() => deleteCampaign(c.id)} className="text-gray-400 hover:text-red-500 p-1.5">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {campaigns.length === 0 && (
            <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-100">
              <p className="text-gray-400">No campaigns yet. Create your first campaign.</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
