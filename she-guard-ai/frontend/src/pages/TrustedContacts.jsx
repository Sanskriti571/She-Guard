import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, Plus, Trash2, Pencil, Phone, X } from 'lucide-react'
import { contactsApi } from '../services/api.js'

const emptyForm = { name: '', phone: '', relationship_label: '', is_primary: false }

export default function TrustedContacts() {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  function load() {
    contactsApi.list().then((res) => setContacts(res.data)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  function openAdd() {
    setForm(emptyForm)
    setEditingId(null)
    setModalOpen(true)
  }

  function openEdit(c) {
    setForm({ name: c.name, phone: c.phone, relationship_label: c.relationship_label || '', is_primary: c.is_primary })
    setEditingId(c.id)
    setModalOpen(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    if (editingId) {
      await contactsApi.update(editingId, form)
    } else {
      await contactsApi.add(form)
    }
    setModalOpen(false)
    load()
  }

  async function handleDelete(id) {
    await contactsApi.remove(id)
    load()
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-semibold">Trusted Contacts</h1>
          <p className="text-white/40 mt-1">They'll be alerted automatically during a potential emergency.</p>
        </div>
        <button onClick={openAdd} className="btn-primary !py-2 !px-5 text-sm">
          <Plus className="w-4 h-4" /> Add Contact
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-white/30 text-sm">Loading…</div>
      ) : contacts.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Phone className="w-8 h-8 text-white/20 mx-auto mb-3" />
          <p className="text-white/40 text-sm mb-4">No trusted contacts yet.</p>
          <button onClick={openAdd} className="btn-primary !py-2 !px-5 text-sm mx-auto">Add your first contact</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {contacts.map((c) => (
            <div key={c.id} className="glass-card p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  {c.is_primary && <Star className="w-4 h-4 text-warn fill-warn" />}
                  <h3 className="font-medium">{c.name}</h3>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(c)} className="text-white/30 hover:text-white p-1"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleDelete(c.id)} className="text-white/30 hover:text-danger p-1"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <p className="text-sm text-white/60">{c.phone}</p>
              {c.relationship_label && <p className="text-xs text-white/30 mt-1">{c.relationship_label}</p>}
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {modalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-base-bg/90 backdrop-blur-md flex items-center justify-center p-4">
            <motion.form
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              onSubmit={handleSave}
              className="glass-card p-7 max-w-sm w-full relative space-y-4"
            >
              <button type="button" onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-white/40 hover:text-white">
                <X className="w-4 h-4" />
              </button>
              <h3 className="font-display font-semibold">{editingId ? 'Edit Contact' : 'Add Trusted Contact'}</h3>
              <input className="input-field" placeholder="Contact Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className="input-field" placeholder="Phone Number" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <input className="input-field" placeholder="Relationship (e.g. Mother)" value={form.relationship_label} onChange={(e) => setForm({ ...form, relationship_label: e.target.value })} />
              <label className="flex items-center gap-2 text-sm text-white/60">
                <input type="checkbox" checked={form.is_primary} onChange={(e) => setForm({ ...form, is_primary: e.target.checked })} />
                Mark as Primary Contact
              </label>
              <button type="submit" className="btn-primary w-full">{editingId ? 'Save Changes' : 'Add Contact'}</button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
