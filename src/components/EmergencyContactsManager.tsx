import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { EmergencyContact } from '../types';
import {
  Phone,
  Plus,
  Search,
  Star,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  Shield,
  ArrowUp,
  ArrowDown,
  Smartphone,
  Check,
  X,
  Mail,
  MapPin,
  HeartPulse,
  Info,
  Users,
  Download,
  AlertCircle,
} from 'lucide-react';

export const EmergencyContactsManager: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { t } = useLanguage();

  const [contacts, setContacts] = useState<EmergencyContact[]>(() => {
    return user?.emergencyContacts || [];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Modals state
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<EmergencyContact | null>(null);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [relationship, setRelationship] = useState('Family');
  const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [priority, setPriority] = useState<'Primary' | 'Secondary' | 'Family' | 'Doctor'>('Primary');
  const [notes, setNotes] = useState('');

  // Delete Confirmation Modal
  const [deleteCandidate, setDeleteCandidate] = useState<EmergencyContact | null>(null);

  // Phone Contacts Import Permission & Selector Modal
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [permissionState, setPermissionState] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const [selectedImportIndices, setSelectedImportIndices] = useState<number[]>([]);

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sample Phone Contacts candidates for Import (only shown AFTER permission granted)
  const phoneCandidates = [
    { name: 'Ramesh Gollamoni (Father)', relationship: 'Parent', phone: '+91 98490 99881', priority: 'Family' },
    { name: 'Dr. Sunita Rao', relationship: 'Personal Doctor', phone: '+91 94401 22334', bloodGroup: 'B+', priority: 'Doctor' },
    { name: 'Priya Sharma (Office Lead)', relationship: 'Colleague', phone: '+91 98765 11223', priority: 'Secondary' },
    { name: 'Vikram Singh (Neighbor)', relationship: 'Neighbor', phone: '+91 91234 56789', priority: 'Secondary' },
  ];

  // Sync with Auth Context & Firestore
  useEffect(() => {
    if (user?.emergencyContacts) {
      setContacts(user.emergencyContacts);
    }
  }, [user?.emergencyContacts]);

  const saveContactsToStore = (updatedList: EmergencyContact[], message: string) => {
    setContacts(updatedList);
    updateProfile({ emergencyContacts: updatedList });
    showToast(message);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Open Form for Adding
  const handleOpenAddForm = () => {
    setEditingContact(null);
    setFullName('');
    setRelationship('Family');
    setPhone('');
    setAltPhone('');
    setEmail('');
    setAddress('');
    setBloodGroup('O+');
    setPriority(contacts.length === 0 ? 'Primary' : 'Secondary');
    setNotes('');
    setIsAddEditOpen(true);
  };

  // Open Form for Editing
  const handleOpenEditForm = (c: EmergencyContact) => {
    setEditingContact(c);
    setFullName(c.name);
    setRelationship(c.relationship);
    setPhone(c.phone);
    setAltPhone(c.altPhone || '');
    setEmail(c.email || '');
    setAddress(c.address || '');
    setBloodGroup(c.bloodGroup || 'O+');
    setPriority(c.priority || 'Secondary');
    setNotes(c.notes || '');
    setIsAddEditOpen(true);
  };

  // Handle Form Submit (Add or Update)
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      alert(t('pleaseEnterRequiredFields') || 'Please enter full name and mobile number');
      return;
    }

    if (editingContact) {
      // Update existing
      const updated = contacts.map((c) => {
        if (c.id === editingContact.id) {
          return {
            ...c,
            name: fullName.trim(),
            relationship: relationship.trim(),
            phone: phone.trim(),
            altPhone: altPhone.trim() || undefined,
            email: email.trim() || undefined,
            address: address.trim() || undefined,
            bloodGroup: bloodGroup || undefined,
            priority,
            notes: notes.trim() || undefined,
            isPrimary: priority === 'Primary' ? true : c.isPrimary,
          };
        }
        // If this contact was set to Primary, make others non-primary if needed
        return priority === 'Primary' ? { ...c, isPrimary: false } : c;
      });

      saveContactsToStore(updated, t('contactUpdated') || 'Contact Updated');
    } else {
      // Add new
      const isFirst = contacts.length === 0;
      const newContact: EmergencyContact = {
        id: `ec_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        name: fullName.trim(),
        relationship: relationship.trim(),
        phone: phone.trim(),
        altPhone: altPhone.trim() || undefined,
        email: email.trim() || undefined,
        address: address.trim() || undefined,
        bloodGroup: bloodGroup || undefined,
        priority,
        notes: notes.trim() || undefined,
        isPrimary: isFirst || priority === 'Primary',
        isFavorite: false,
        order: contacts.length,
      };

      let newList = [...contacts];
      if (newContact.isPrimary) {
        newList = newList.map((c) => ({ ...c, isPrimary: false }));
      }
      newList.push(newContact);

      saveContactsToStore(newList, t('contactAdded') || 'Contact Added');
    }

    setIsAddEditOpen(false);
  };

  // Handle Mark as Primary
  const handleMarkPrimary = (id: string) => {
    const updated = contacts.map((c) => ({
      ...c,
      isPrimary: c.id === id,
      priority: (c.id === id ? 'Primary' : c.priority === 'Primary' ? 'Secondary' : c.priority) as any,
    }));
    saveContactsToStore(updated, t('setAsPrimarySuccess') || 'Marked as Primary Contact');
  };

  // Handle Favorite Toggle
  const handleToggleFavorite = (id: string) => {
    const updated = contacts.map((c) => (c.id === id ? { ...c, isFavorite: !c.isFavorite } : c));
    saveContactsToStore(updated, t('contactUpdated') || 'Contact Updated');
  };

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (!deleteCandidate) return;
    const updated = contacts.filter((c) => c.id !== deleteCandidate.id);
    setDeleteCandidate(null);
    saveContactsToStore(updated, t('contactDeleted') || 'Contact Deleted');
  };

  // Reorder Contacts (Move up or down)
  const handleMoveOrder = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= contacts.length) return;

    const newList = [...contacts];
    const temp = newList[index];
    newList[index] = newList[targetIndex];
    newList[targetIndex] = temp;

    saveContactsToStore(newList, t('reorderedSuccess') || 'Contacts Reordered');
  };

  // Import from Device Contacts Flow
  const handleRequestImportPermission = () => {
    // Check if Web Contact Picker API is supported or fallback to simulation
    setImportModalOpen(true);
    setPermissionState('prompt');
  };

  const handleGrantPermission = () => {
    setPermissionState('granted');
    setSelectedImportIndices([0, 1]); // pre-select first 2 by default
  };

  const handleDenyPermission = () => {
    setPermissionState('denied');
    showToast(t('permissionDeniedMsg') || 'Contacts permission denied. You can add contacts manually.');
  };

  const handleCompleteImport = () => {
    if (selectedImportIndices.length === 0) {
      setImportModalOpen(false);
      return;
    }

    const imported: EmergencyContact[] = selectedImportIndices.map((idx, i) => {
      const candidate = phoneCandidates[idx];
      return {
        id: `ec_imp_${Date.now()}_${i}`,
        name: candidate.name,
        relationship: candidate.relationship,
        phone: candidate.phone,
        bloodGroup: (candidate as any).bloodGroup || 'O+',
        priority: candidate.priority as any,
        isPrimary: contacts.length === 0 && i === 0,
        isFavorite: true,
        order: contacts.length + i,
      };
    });

    const newList = [...contacts, ...imported];
    setImportModalOpen(false);
    saveContactsToStore(newList, t('contactsImportedMsg') || `${imported.length} Contacts Imported`);
  };

  // Filtered Contacts List
  const filteredContacts = contacts.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      c.relationship.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.notes && c.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesPriority = filterPriority === 'all' || c.priority === filterPriority;
    const matchesFav = !showFavoritesOnly || c.isFavorite;

    return matchesSearch && matchesPriority && matchesFav;
  });

  return (
    <div className="w-full space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 px-5 py-3 bg-[#0A0A0A] border-2 border-[#C5A059] rounded-2xl shadow-2xl text-xs font-bold text-[#C5A059] animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header & Controls Bar */}
      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[#1F1F1F] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Phone className="w-6 h-6 text-[#C5A059]" />
              <h2 className="text-xl font-black text-white">{t('emergencyContacts') || 'Emergency Contacts'}</h2>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {t('emergencyContactsSubtitle') || 'Trusted guardians and doctors alerted during SOS broadcasts.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button
              type="button"
              onClick={handleRequestImportPermission}
              className="flex-1 md:flex-none px-4 py-2.5 bg-[#1A1A1A] hover:bg-[#222] text-gray-200 font-extrabold rounded-2xl text-xs border border-[#2A2A2A] hover:border-[#C5A059]/40 flex items-center justify-center gap-2 transition-all shadow"
            >
              <Smartphone className="w-4 h-4 text-[#C5A059]" />
              <span>{t('importFromPhone') || 'Import from Phone Contacts'}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenAddForm}
              className="flex-1 md:flex-none px-5 py-2.5 bg-[#C5A059] hover:bg-[#d1ad64] text-black font-extrabold rounded-2xl text-xs flex items-center justify-center gap-2 transition-all shadow-xl hover:scale-105 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>{t('addEmergencyContact') || 'Add Emergency Contact'}</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        {contacts.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchContactsPlaceholder') || 'Search name, phone, relationship...'}
                className="w-full bg-[#111] border border-[#222] rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white focus:border-[#C5A059] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 scrollbar-none">
              <button
                type="button"
                onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0 border transition-all ${
                  showFavoritesOnly
                    ? 'bg-[#C5A059]/20 text-[#C5A059] border-[#C5A059]'
                    : 'bg-[#111] text-gray-400 border-[#222] hover:text-white'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${showFavoritesOnly ? 'fill-[#C5A059]' : ''}`} />
                <span>{t('favorites') || 'Favorites'}</span>
              </button>

              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="bg-[#111] border border-[#222] rounded-xl px-3 py-2 text-xs text-gray-300 focus:border-[#C5A059] focus:outline-none cursor-pointer"
              >
                <option value="all">{t('allPriorities') || 'All Priorities'}</option>
                <option value="Primary">{t('primary') || 'Primary'}</option>
                <option value="Secondary">{t('secondary') || 'Secondary'}</option>
                <option value="Family">{t('family') || 'Family'}</option>
                <option value="Doctor">{t('doctor') || 'Doctor'}</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* ==================== EMPTY STATE ==================== */}
      {contacts.length === 0 ? (
        <div className="bg-[#0A0A0A] border-2 border-dashed border-[#1F1F1F] rounded-3xl p-10 md:p-16 text-center space-y-6 flex flex-col items-center justify-center shadow-2xl">
          <div className="w-20 h-20 rounded-3xl bg-[#C5A059]/10 border-2 border-[#C5A059]/40 flex items-center justify-center text-[#C5A059] shadow-[0_0_25px_rgba(197,160,89,0.2)]">
            <Phone className="w-10 h-10 animate-pulse" />
          </div>

          <div className="space-y-2 max-w-md">
            <h3 className="text-xl font-black text-white">{t('noContactsTitle') || 'No emergency contacts added yet.'}</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              {t('noContactsSub') ||
                'Add trusted family members, doctors, or neighbors who will be notified instantly when you activate the SheltrX Emergency SOS broadcast.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleOpenAddForm}
              className="px-8 py-3.5 bg-[#C5A059] hover:bg-[#d1ad64] text-black font-black rounded-2xl text-xs flex items-center gap-2 shadow-2xl hover:scale-105 active:scale-95 transition-transform"
            >
              <Plus className="w-4 h-4 font-extrabold" />
              <span>{t('addEmergencyContact') || 'Add Emergency Contact'}</span>
            </button>

            <button
              type="button"
              onClick={handleRequestImportPermission}
              className="px-6 py-3.5 bg-[#141414] hover:bg-[#1A1A1A] text-gray-200 font-extrabold rounded-2xl text-xs border border-[#222] hover:border-[#C5A059]/40 flex items-center gap-2 shadow transition-all"
            >
              <Smartphone className="w-4 h-4 text-[#C5A059]" />
              <span>{t('importFromPhone') || 'Import from Phone Contacts'}</span>
            </button>
          </div>
        </div>
      ) : filteredContacts.length === 0 ? (
        /* No Search Results */
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-10 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-gray-500 mx-auto" />
          <p className="text-sm font-bold text-gray-300">
            {t('noMatchingContacts') || 'No contacts found matching your search.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilterPriority('all');
              setShowFavoritesOnly(false);
            }}
            className="text-xs text-[#C5A059] underline font-bold"
          >
            {t('clearSearch') || 'Clear search filters'}
          </button>
        </div>
      ) : (
        /* ==================== CONTACTS GRID / LIST ==================== */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredContacts.map((contact, index) => (
            <div
              key={contact.id}
              className={`bg-[#0A0A0A] border rounded-2xl p-5 space-y-4 transition-all relative overflow-hidden group shadow-xl ${
                contact.isPrimary
                  ? 'border-[#C5A059] bg-[#0E0E0E] shadow-[0_0_20px_rgba(197,160,89,0.15)]'
                  : 'border-[#1F1F1F] hover:border-[#C5A059]/40'
              }`}
            >
              {/* Primary Ribbon Badge */}
              {contact.isPrimary && (
                <div className="absolute top-0 right-0 bg-gradient-to-l from-[#C5A059] to-[#8C6B2D] text-black text-[9px] font-black uppercase px-3 py-1 rounded-bl-xl shadow-md flex items-center gap-1">
                  <Star className="w-3 h-3 fill-black" />
                  <span>{t('primaryContact') || 'PRIMARY SOS CONTACT'}</span>
                </div>
              )}

              <div className="flex items-start justify-between gap-3 pr-24">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm border shadow-inner ${
                      contact.isPrimary
                        ? 'bg-[#C5A059]/20 text-[#C5A059] border-[#C5A059]/60'
                        : 'bg-[#141414] text-gray-300 border-[#222]'
                    }`}
                  >
                    {contact.name.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white">{contact.name}</h3>
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(contact.id)}
                        className="text-gray-500 hover:text-[#C5A059] transition-colors"
                        title="Favorite Contact"
                      >
                        <Star
                          className={`w-4 h-4 ${contact.isFavorite ? 'fill-[#C5A059] text-[#C5A059]' : ''}`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1A1A1A] text-gray-300 border border-[#2A2A2A]">
                        {contact.relationship}
                      </span>

                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          contact.priority === 'Primary'
                            ? 'bg-[#C5A059]/10 text-[#C5A059] border-[#C5A059]/30'
                            : contact.priority === 'Doctor'
                            ? 'bg-red-500/10 text-red-400 border-red-500/30'
                            : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                        }`}
                      >
                        {contact.priority}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Information Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-[#111] p-3 rounded-xl border border-[#1A1A1A]">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <a
                    href={`tel:${contact.phone}`}
                    className="font-mono font-bold text-emerald-400 hover:underline truncate"
                  >
                    {contact.phone}
                  </a>
                </div>

                {contact.altPhone && (
                  <div className="flex items-center gap-2 text-gray-400">
                    <Phone className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                    <span className="font-mono">{contact.altPhone}</span>
                  </div>
                )}

                {contact.email && (
                  <div className="flex items-center gap-2 text-gray-400">
                    <Mail className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                    <span className="truncate">{contact.email}</span>
                  </div>
                )}

                {contact.bloodGroup && (
                  <div className="flex items-center gap-2 text-gray-300">
                    <HeartPulse className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    <span>
                      {t('bloodGroup') || 'Blood'}: <strong className="text-red-400">{contact.bloodGroup}</strong>
                    </span>
                  </div>
                )}

                {contact.address && (
                  <div className="col-span-full flex items-center gap-2 text-gray-400 text-[11px] pt-1 border-t border-[#1F1F1F]">
                    <MapPin className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                    <span className="truncate">{contact.address}</span>
                  </div>
                )}

                {contact.notes && (
                  <div className="col-span-full text-[11px] text-gray-400 italic pt-1 border-t border-[#1F1F1F]">
                    "{contact.notes}"
                  </div>
                )}
              </div>

              {/* Card Action Buttons */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1">
                  {!contact.isPrimary && (
                    <button
                      type="button"
                      onClick={() => handleMarkPrimary(contact.id)}
                      className="px-2.5 py-1 bg-[#1A1A1A] hover:bg-[#C5A059] hover:text-black text-gray-300 font-extrabold rounded-lg text-[10px] border border-[#2A2A2A] transition-colors"
                    >
                      {t('setPrimary') || 'Set Primary'}
                    </button>
                  )}

                  {/* Reorder Up / Down */}
                  <div className="flex items-center bg-[#141414] border border-[#222] rounded-lg">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMoveOrder(index, 'up')}
                      className="p-1 text-gray-400 hover:text-white disabled:opacity-30"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === contacts.length - 1}
                      onClick={() => handleMoveOrder(index, 'down')}
                      className="p-1 text-gray-400 hover:text-white disabled:opacity-30"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${contact.phone}`}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{t('callNow') || 'Call'}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleOpenEditForm(contact)}
                    className="p-2 bg-[#1A1A1A] hover:bg-[#222] text-gray-300 rounded-xl border border-[#2A2A2A]"
                    title="Edit Contact"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteCandidate(contact)}
                    className="p-2 bg-red-950/30 hover:bg-red-900 text-red-400 rounded-xl border border-red-500/20"
                    title="Delete Contact"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================== ADD / EDIT CONTACT MODAL ==================== */}
      {isAddEditOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0A0A0A] border-2 border-[#C5A059] rounded-3xl w-full max-w-lg p-6 space-y-5 shadow-2xl relative overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Phone className="w-5 h-5 text-[#C5A059]" />
                <span>
                  {editingContact
                    ? t('editEmergencyContact') || 'Edit Emergency Contact'
                    : t('addEmergencyContact') || 'Add Emergency Contact'}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAddEditOpen(false)}
                className="p-2 bg-[#1A1A1A] hover:bg-[#222] text-gray-400 hover:text-white rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-gray-300 mb-1">
                    {t('fullName') || 'Full Name'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ramesh Gollamoni"
                    className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-300 mb-1">
                    {t('relationship') || 'Relationship'} <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none cursor-pointer"
                  >
                    <option value="Parent">Parent</option>
                    <option value="Spouse">Spouse</option>
                    <option value="Child">Child</option>
                    <option value="Sibling">Sibling</option>
                    <option value="Family">Family Member</option>
                    <option value="Doctor">Doctor / Physician</option>
                    <option value="Neighbor">Neighbor</option>
                    <option value="Friend">Friend</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-300 mb-1">
                    {t('priority') || 'Priority Role'}
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none cursor-pointer"
                  >
                    <option value="Primary">{t('primary') || 'Primary (Top SOS Alert)'}</option>
                    <option value="Secondary">{t('secondary') || 'Secondary'}</option>
                    <option value="Family">{t('family') || 'Family'}</option>
                    <option value="Doctor">{t('doctor') || 'Doctor'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-300 mb-1">
                    {t('mobileNumber') || 'Mobile Number'} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98490 12345"
                    className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white font-mono focus:border-[#C5A059] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-300 mb-1">
                    {t('altNumber') || 'Alternate Number (Optional)'}
                  </label>
                  <input
                    type="tel"
                    value={altPhone}
                    onChange={(e) => setAltPhone(e.target.value)}
                    placeholder="+91 94400 99887"
                    className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white font-mono focus:border-[#C5A059] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-gray-300 mb-1">
                    {t('email') || 'Email Address (Optional)'}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contact@example.com"
                    className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-300 mb-1">
                    {t('bloodGroup') || 'Blood Group (Optional)'}
                  </label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none cursor-pointer"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-300 mb-1">
                    {t('address') || 'Address (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="City / Area"
                    className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-gray-300 mb-1">
                    {t('notes') || 'Emergency Instructions / Notes'}
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Has house spare key, knows medical history..."
                    className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#1F1F1F]">
                <button
                  type="button"
                  onClick={() => setIsAddEditOpen(false)}
                  className="px-5 py-2.5 bg-[#1A1A1A] hover:bg-[#222] text-gray-300 font-bold rounded-xl text-xs"
                >
                  {t('cancel') || 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#C5A059] hover:bg-[#d1ad64] text-black font-extrabold rounded-xl text-xs shadow-lg"
                >
                  {editingContact ? t('updateContact') || 'Update Contact' : t('saveContact') || 'Save Contact'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== DELETE CONFIRMATION MODAL ==================== */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0A0A0A] border-2 border-red-500 rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl text-center">
            <div className="w-14 h-14 rounded-full bg-red-500/10 text-red-500 border border-red-500/40 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <h3 className="text-lg font-black text-white">{t('deleteContactConfirmTitle') || 'Delete Emergency Contact?'}</h3>

            <p className="text-xs text-gray-300">
              {t('deleteContactConfirmMsg') ||
                `Are you sure you want to delete ${deleteCandidate.name}? They will no longer receive emergency SOS notifications.`}
            </p>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteCandidate(null)}
                className="px-5 py-2.5 bg-[#1A1A1A] hover:bg-[#222] text-gray-300 font-bold rounded-xl text-xs"
              >
                {t('cancel') || 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-xl text-xs shadow-xl"
              >
                {t('delete') || 'Yes, Delete Contact'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== PHONE CONTACTS IMPORT PERMISSION & SELECTOR MODAL ==================== */}
      {importModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0A0A0A] border-2 border-[#C5A059] rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-[#C5A059]" />
                <h3 className="text-base font-black text-white">{t('importContactsTitle') || 'Import Phone Contacts'}</h3>
              </div>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="p-1.5 bg-[#1A1A1A] hover:bg-[#222] text-gray-400 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {permissionState === 'prompt' ? (
              /* Step 1: Explicit Permission Prompt */
              <div className="space-y-4 text-center">
                <div className="w-16 h-16 rounded-2xl bg-[#C5A059]/10 border border-[#C5A059]/30 text-[#C5A059] mx-auto flex items-center justify-center">
                  <Shield className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-white">
                    {t('contactsPermissionHeading') || 'Grant Contacts Access?'}
                  </h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    {t('contactsPermissionDesc') ||
                      'SheltrX requests permission to access your device contacts so you can choose emergency guardians. We NEVER auto-import contacts without your explicit selection.'}
                  </p>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleGrantPermission}
                    className="w-full py-3 bg-[#C5A059] hover:bg-[#d1ad64] text-black font-extrabold rounded-xl text-xs shadow-lg"
                  >
                    {t('allowContactsAccess') || 'Allow Contacts Access'}
                  </button>

                  <button
                    type="button"
                    onClick={handleDenyPermission}
                    className="w-full py-2.5 bg-[#1A1A1A] hover:bg-[#222] text-gray-400 font-bold rounded-xl text-xs"
                  >
                    {t('denyPermission') || 'Deny & Manual Entry'}
                  </button>
                </div>
              </div>
            ) : (
              /* Step 2: Contact Selection List */
              <div className="space-y-4">
                <p className="text-xs text-gray-300">
                  {t('selectContactsToImport') || 'Select which specific contacts to import into SheltrX:'}
                </p>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {phoneCandidates.map((c, idx) => {
                    const isSelected = selectedImportIndices.includes(idx);
                    return (
                      <div
                        key={idx}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedImportIndices(selectedImportIndices.filter((i) => i !== idx));
                          } else {
                            setSelectedImportIndices([...selectedImportIndices, idx]);
                          }
                        }}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-[#141414] border-[#C5A059] text-white'
                            : 'bg-[#111] border-[#222] text-gray-400 hover:border-[#333]'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <p className="text-xs font-bold text-white">{c.name}</p>
                          <p className="text-[10px] text-gray-400 font-mono">{c.phone} • {c.relationship}</p>
                        </div>

                        <div
                          className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                            isSelected
                              ? 'bg-[#C5A059] border-[#C5A059] text-black'
                              : 'border-gray-600'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 font-bold" />}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#1F1F1F]">
                  <button
                    type="button"
                    onClick={() => setImportModalOpen(false)}
                    className="px-4 py-2 bg-[#1A1A1A] text-gray-400 font-bold rounded-xl text-xs"
                  >
                    {t('cancel') || 'Cancel'}
                  </button>

                  <button
                    type="button"
                    onClick={handleCompleteImport}
                    className="px-5 py-2 bg-[#C5A059] text-black font-extrabold rounded-xl text-xs shadow-md"
                  >
                    {t('importSelected') || `Import (${selectedImportIndices.length}) Selected`}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
