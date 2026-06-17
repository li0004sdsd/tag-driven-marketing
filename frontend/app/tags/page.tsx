'use client'
import { useEffect, useState } from 'react'
import AppLayout from '@/components/Layout'
import { tagApi } from '@/lib/api'
import { Plus, Trash2, Zap } from 'lucide-react'

export default function TagsPage() {
  const [categories, setCategories] = useState<any[]>([])
  const [tags, setTags] = useState<any[]>([])
  const [rules, setRules] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'categories' | 'tags' | 'rules'>('categories')
  const [showCatForm, setShowCatForm] = useState(false)
  const [showTagForm, setShowTagForm] = useState(false)
  const [showRuleForm, setShowRuleForm] = useState(false)
  const [catForm, setCatForm] = useState({ name: '', description: '' })
  const [tagForm, setTagForm] = useState({ name: '', description: '', category_id: 0, color: '#6366f1' })
  const [ruleForm, setRuleForm] = useState({ tag_id: 0, rule_type: 'purchase', condition: '', is_active: true })

  const load = async () => {
    const [c, t, r] = await Promise.all([tagApi.getCategories(), tagApi.getTags(), tagApi.getRules()])
    setCategories(c.data)
    setTags(t.data)
    setRules(r.data)
  }

  useEffect(() => { load() }, [])

  const createCat = async (e: React.FormEvent) => {
    e.preventDefault()
    await tagApi.createCategory(catForm)
    setCatForm({ name: '', description: '' })
    setShowCatForm(false)
    load()
  }

  const createTag = async (e: React.FormEvent) => {
    e.preventDefault()
    await tagApi.createTag({ ...tagForm, category_id: Number(tagForm.category_id) })
    setTagForm({ name: '', description: '', category_id: 0, color: '#6366f1' })
    setShowTagForm(false)
    load()
  }

  const createRule = async (e: React.FormEvent) => {
    e.preventDefault()
    await tagApi.createRule({ ...ruleForm, tag_id: Number(ruleForm.tag_id) })
    setRuleForm({ tag_id: 0, rule_type: 'purchase', condition: '', is_active: true })
    setShowRuleForm(false)
    load()
  }

  const getCatName = (id: number) => categories.find((c) => c.id === id)?.name || '-'
  const getTagName = (id: number) => tags.find((t) => t.id === id)?.name || '-'

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tag Management</h1>
            <p className="text-gray-500 mt-1">Manage tag taxonomy and auto-rules</p>
          </div>
        </div>
        <div className="flex gap-2 border-b border-gray-200">
          {(['categories', 'tags', 'rules'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors capitalize ${
                activeTab === tab ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab === 'rules' ? 'Auto-Rules' : tab}
            </button>
          ))}
        </div>

        {activeTab === 'categories' && (
          <div className="space-y-4">
            <button
              onClick={() => setShowCatForm(!showCatForm)}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
            >
              <Plus className="w-4 h-4" /> New Category
            </button>
            {showCatForm && (
              <form onSubmit={createCat} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
                <h3 className="font-semibold">New Tag Category</h3>
                <input required value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  placeholder="Category name" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                <input value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  placeholder="Description (optional)" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                <div className="flex gap-2">
                  <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm">Create</button>
                  <button type="button" onClick={() => setShowCatForm(false)} className="border border-gray-300 px-4 py-2 rounded-lg text-sm">Cancel</button>
                </div>
              </form>
            )}
            <div className="grid grid-cols-3 gap-4">
              {categories.map((cat) => (
                <div key={cat.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">{cat.name}</h3>
                      {cat.description && <p className="text-sm text-gray-500 mt-1">{cat.description}</p>}
                      <p className="text-xs text-gray-400 mt-2">{tags.filter((t) => t.category_id === cat.id).length} tags</p>
                    </div>
                    <button onClick={() => tagApi.deleteCategory(cat.id).then(load)} className="text-gray-400 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'tags' && (
          <div className="space-y-4">
            <button
              onClick={() => setShowTagForm(!showTagForm)}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
            >
              <Plus className="w-4 h-4" /> New Tag
            </button>
            {showTagForm && (
              <form onSubmit={createTag} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
                <h3 className="font-semibold">New Tag</h3>
                <input required value={tagForm.name} onChange={(e) => setTagForm({ ...tagForm, name: e.target.value })}
                  placeholder="Tag name" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                <input value={tagForm.description} onChange={(e) => setTagForm({ ...tagForm, description: e.target.value })}
                  placeholder="Description" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                <select required value={tagForm.category_id} onChange={(e) => setTagForm({ ...tagForm, category_id: Number(e.target.value) })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option value={0}>Select category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <div className="flex items-center gap-3">
                  <label className="text-sm text-gray-600">Color:</label>
                  <input type="color" value={tagForm.color} onChange={(e) => setTagForm({ ...tagForm, color: e.target.value })} />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm">Create</button>
                  <button type="button" onClick={() => setShowTagForm(false)} className="border border-gray-300 px-4 py-2 rounded-lg text-sm">Cancel</button>
                </div>
              </form>
            )}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {['Tag Name', 'Category', 'Description', 'Color', 'Actions'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {tags.map((tag) => (
                    <tr key={tag.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{tag.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{getCatName(tag.category_id)}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{tag.description || '-'}</td>
                      <td className="px-4 py-3">
                        <span className="inline-block w-6 h-6 rounded-full border" style={{ backgroundColor: tag.color }} />
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => tagApi.deleteTag(tag.id).then(load)} className="text-gray-400 hover:text-red-500">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'rules' && (
          <div className="space-y-4">
            <button
              onClick={() => setShowRuleForm(!showRuleForm)}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
            >
              <Zap className="w-4 h-4" /> New Auto-Rule
            </button>
            {showRuleForm && (
              <form onSubmit={createRule} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
                <h3 className="font-semibold">New Auto-Tag Rule</h3>
                <select required value={ruleForm.tag_id} onChange={(e) => setRuleForm({ ...ruleForm, tag_id: Number(e.target.value) })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option value={0}>Select tag to auto-assign</option>
                  {tags.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <select value={ruleForm.rule_type} onChange={(e) => setRuleForm({ ...ruleForm, rule_type: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  {['purchase', 'pageview', 'signup', 'custom'].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <input required value={ruleForm.condition} onChange={(e) => setRuleForm({ ...ruleForm, condition: e.target.value })}
                  placeholder="Condition (e.g. amount > 100)" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                <div className="flex gap-2">
                  <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm">Create</button>
                  <button type="button" onClick={() => setShowRuleForm(false)} className="border border-gray-300 px-4 py-2 rounded-lg text-sm">Cancel</button>
                </div>
              </form>
            )}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {['Tag', 'Type', 'Condition', 'Active', 'Actions'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {rules.map((rule) => (
                    <tr key={rule.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{getTagName(rule.tag_id)}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{rule.rule_type}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 font-mono">{rule.condition}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${rule.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {rule.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => tagApi.deleteRule(rule.id).then(load)} className="text-gray-400 hover:text-red-500">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
