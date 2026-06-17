'use client'
import { useEffect, useState } from 'react'
import AppLayout from '@/components/Layout'
import { authApi, tagApi, userTagApi } from '@/lib/api'
import { History, Plus, X } from 'lucide-react'

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const [tags, setTags] = useState<any[]>([])
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [userTags, setUserTags] = useState<any[]>([])
  const [history, setHistory] = useState<any[]>([])
  const [showHistory, setShowHistory] = useState(false)
  const [assignTagId, setAssignTagId] = useState(0)

  useEffect(() => {
    authApi.users().then((r) => setUsers(r.data))
    tagApi.getTags().then((r) => setTags(r.data))
  }, [])

  const selectUser = async (user: any) => {
    setSelectedUser(user)
    setShowHistory(false)
    const [ut] = await Promise.all([userTagApi.getUserTags(user.id)])
    setUserTags(ut.data)
  }

  const loadHistory = async () => {
    if (!selectedUser) return
    const h = await userTagApi.getHistory(selectedUser.id)
    setHistory(h.data)
    setShowHistory(true)
  }

  const assignTag = async () => {
    if (!selectedUser || !assignTagId) return
    await userTagApi.assignTag(selectedUser.id, Number(assignTagId))
    const ut = await userTagApi.getUserTags(selectedUser.id)
    setUserTags(ut.data)
    setAssignTagId(0)
  }

  const removeTag = async (tagId: number) => {
    if (!selectedUser) return
    await userTagApi.removeTag(selectedUser.id, tagId)
    const ut = await userTagApi.getUserTags(selectedUser.id)
    setUserTags(ut.data)
  }

  const getTagName = (id: number) => tags.find((t) => t.id === id)?.name || `Tag ${id}`
  const getTagColor = (id: number) => tags.find((t) => t.id === id)?.color || '#6366f1'

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-500 mt-1">Manage user tags and view history</p>
        </div>
        <div className="grid grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Users ({users.length})</h2>
            </div>
            <div className="divide-y divide-gray-50">
              {users.map((user) => (
                <button
                  key={user.id}
                  onClick={() => selectUser(user)}
                  className={`w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors ${selectedUser?.id === user.id ? 'bg-indigo-50 border-l-2 border-indigo-600' : ''}`}
                >
                  <p className="text-sm font-medium text-gray-900">{user.username}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </button>
              ))}
            </div>
          </div>
          <div className="col-span-2 space-y-4">
            {selectedUser ? (
              <>
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-gray-900">{selectedUser.username}'s Tags</h2>
                    <button onClick={loadHistory} className="flex items-center gap-1 text-sm text-indigo-600 hover:underline">
                      <History className="w-4 h-4" /> View History
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {userTags.map((ut) => (
                      <span
                        key={ut.id}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm text-white"
                        style={{ backgroundColor: getTagColor(ut.tag_id) }}
                      >
                        {getTagName(ut.tag_id)}
                        <button onClick={() => removeTag(ut.tag_id)} className="hover:opacity-70">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                    {userTags.length === 0 && <p className="text-sm text-gray-400">No tags assigned</p>}
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={assignTagId}
                      onChange={(e) => setAssignTagId(Number(e.target.value))}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm flex-1"
                    >
                      <option value={0}>Select tag to assign...</option>
                      {tags.filter((t) => !userTags.find((ut) => ut.tag_id === t.id)).map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                    <button onClick={assignTag} className="flex items-center gap-1 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm">
                      <Plus className="w-4 h-4" /> Assign
                    </button>
                  </div>
                </div>
                {showHistory && (
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <h3 className="font-semibold text-gray-900 mb-4">Tag History</h3>
                    <div className="space-y-2">
                      {history.map((h) => (
                        <div key={h.id} className="flex items-center gap-3 text-sm py-2 border-b border-gray-50 last:border-0">
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${h.action === 'assigned' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                            {h.action}
                          </span>
                          <span className="font-medium">{getTagName(h.tag_id)}</span>
                          <span className="text-gray-400">by {h.performed_by}</span>
                          {h.note && <span className="text-gray-500 italic">{h.note}</span>}
                          <span className="ml-auto text-gray-400">{new Date(h.timestamp).toLocaleDateString()}</span>
                        </div>
                      ))}
                      {history.length === 0 && <p className="text-sm text-gray-400">No history</p>}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white rounded-xl p-12 shadow-sm border border-gray-100 flex items-center justify-center">
                <p className="text-gray-400">Select a user to manage their tags</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
