import { useState, useEffect } from 'react';
import { X, Plus, Trash2, Star, User } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getUserId } from '../lib/utils';
import type { EmergencyContact } from '../types';

interface ContactsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RELATIONSHIPS = ['Parent', 'Sibling', 'Friend', 'Partner', 'Relative', 'Police', 'Other'];

export default function ContactsModal({ isOpen, onClose }: ContactsModalProps) {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    relationship: 'Friend',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchContacts();
    }
  }, [isOpen]);

  const fetchContacts = async () => {
    const userId = getUserId();
    const { data, error } = await supabase
      .from('emergency_contacts')
      .select('*')
      .eq('user_id', userId)
      .order('is_primary', { ascending: false })
      .order('created_at', { ascending: false });

    if (!error && data) {
      setContacts(data);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;

    setLoading(true);
    const userId = getUserId();

    const { error } = await supabase.from('emergency_contacts').insert({
      user_id: userId,
      name: formData.name,
      phone: formData.phone,
      email: formData.email || null,
      relationship: formData.relationship,
      is_primary: contacts.length === 0,
    });

    if (!error) {
      setFormData({ name: '', phone: '', email: '', relationship: 'Friend' });
      setIsAdding(false);
      fetchContacts();
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('emergency_contacts').delete().eq('id', id);
    fetchContacts();
  };

  const togglePrimary = async (id: string, currentStatus: boolean) => {
    if (!currentStatus) {
      await supabase
        .from('emergency_contacts')
        .update({ is_primary: false })
        .eq('user_id', getUserId());
    }

    await supabase
      .from('emergency_contacts')
      .update({ is_primary: !currentStatus })
      .eq('id', id);

    fetchContacts();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl sm:rounded-3xl max-w-md w-full max-h-[95vh] sm:max-h-[90vh] overflow-hidden shadow-2xl border border-white/10">
        <div className="p-4 sm:p-6 border-b border-white/10 bg-gradient-to-r from-red-500/10 to-purple-600/10">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl sm:text-2xl font-bold text-white">Emergency Contacts</h2>
            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 hover:bg-white/10 rounded-full transition-colors touch-manipulation active:scale-95"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </button>
          </div>
          <p className="text-gray-400 text-xs sm:text-sm">
            All contacts will be notified simultaneously when you use the emergency button
          </p>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(95vh-120px)] sm:max-h-[calc(90vh-140px)]">
          {!isAdding ? (
            <>
              <button
                onClick={() => setIsAdding(true)}
                className="w-full p-3 sm:p-4 bg-gradient-to-r from-red-500 to-purple-600 rounded-xl text-white font-semibold mb-3 sm:mb-4 hover:shadow-lg transition-all flex items-center justify-center gap-2 touch-manipulation active:scale-95 text-sm sm:text-base"
              >
                <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                Add New Contact
              </button>

              <div className="space-y-3">
                {contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="bg-white/5 backdrop-blur-sm rounded-xl p-3 sm:p-4 border border-white/10 hover:bg-white/10 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
                        <div className="p-1.5 sm:p-2 bg-gradient-to-br from-red-500/20 to-purple-600/20 rounded-lg flex-shrink-0">
                          <User className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                            <h3 className="text-white font-semibold text-sm sm:text-base truncate">{contact.name}</h3>
                            {contact.is_primary && (
                              <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-yellow-400 fill-yellow-400 flex-shrink-0" />
                            )}
                          </div>
                          <p className="text-gray-400 text-xs sm:text-sm break-all">{contact.phone}</p>
                          <p className="text-gray-500 text-xs mt-1">{contact.relationship}</p>
                        </div>
                      </div>
                      <div className="flex gap-1 sm:gap-2 flex-shrink-0">
                        <button
                          onClick={() => togglePrimary(contact.id, contact.is_primary)}
                          className="p-1.5 sm:p-2 hover:bg-white/10 rounded-lg transition-colors touch-manipulation active:scale-95"
                        >
                          <Star
                            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                              contact.is_primary
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-gray-400'
                            }`}
                          />
                        </button>
                        <button
                          onClick={() => handleDelete(contact.id)}
                          className="p-1.5 sm:p-2 hover:bg-red-500/20 rounded-lg transition-colors touch-manipulation active:scale-95"
                        >
                          <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {contacts.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    <User className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No emergency contacts added yet</p>
                    <p className="text-sm mt-1">Add your first contact to get started</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-white text-sm font-medium mb-1.5 sm:mb-2">Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2.5 sm:p-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-red-500/50 text-sm sm:text-base"
                  placeholder="John Doe"
                  required
                />
              </div>

              <div>
                <label className="block text-white text-sm font-medium mb-1.5 sm:mb-2">Phone *</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full p-2.5 sm:p-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-red-500/50 text-sm sm:text-base"
                  placeholder="+1234567890"
                  required
                />
              </div>

              <div>
                <label className="block text-white text-sm font-medium mb-1.5 sm:mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full p-2.5 sm:p-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-red-500/50 text-sm sm:text-base"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label className="block text-white text-sm font-medium mb-1.5 sm:mb-2">Relationship *</label>
                <select
                  value={formData.relationship}
                  onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
                  className="w-full p-2.5 sm:p-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-red-500/50 text-sm sm:text-base"
                >
                  {RELATIONSHIPS.map((rel) => (
                    <option key={rel} value={rel} className="bg-gray-900">
                      {rel}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAdding(false);
                    setFormData({ name: '', phone: '', email: '', relationship: 'Friend' });
                  }}
                  className="flex-1 p-2.5 sm:p-3 bg-white/5 rounded-xl text-white font-semibold hover:bg-white/10 transition-all touch-manipulation active:scale-95 text-sm sm:text-base"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 p-2.5 sm:p-3 bg-gradient-to-r from-red-500 to-purple-600 rounded-xl text-white font-semibold hover:shadow-lg transition-all disabled:opacity-50 touch-manipulation active:scale-95 text-sm sm:text-base"
                >
                  {loading ? 'Adding...' : 'Add Contact'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
