import React, { useState, useEffect } from "react";
import { Search, MessageSquare, Plus, LogOut, UserPlus, Sparkles, Database, Shield, MoreVertical } from "lucide-react";
import { User, Message } from "../types";

interface SidebarProps {
  currentUser: User;
  users: User[];
  onSelectUser: (user: User) => void;
  selectedUserId?: string;
  messages: Message[];
  onLogout: () => void;
  onOpenSqlViewer: () => void;
  onForceRefreshUsers: () => void;
}

export default function Sidebar({
  currentUser,
  users,
  onSelectUser,
  selectedUserId,
  messages,
  onLogout,
  onOpenSqlViewer,
  onForceRefreshUsers
}: SidebarProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [newContactName, setNewContactName] = useState("");
  const [newContactPhone, setNewContactPhone] = useState("");
  const [newContactMethod, setNewContactMethod] = useState<"phone" | "google">("phone");
  const [newContactEmail, setNewContactEmail] = useState("");
  const [modalError, setModalError] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Filter out the current user from the contact list
  const contacts = users.filter(u => u.id !== currentUser.id);

  // Search filter
  const filteredContacts = contacts.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.phone && c.phone.includes(searchTerm)) ||
    (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Function to get the last message and timestamp for a contact
  const getLastMessage = (contactId: string) => {
    const chatHistory = messages.filter(
      m =>
        (m.senderId === currentUser.id && m.receiverId === contactId) ||
        (m.senderId === contactId && m.receiverId === currentUser.id)
    );
    if (chatHistory.length === 0) return null;
    return chatHistory[chatHistory.length - 1];
  };

  // Function to get count of unread messages from a contact
  const getUnreadCount = (contactId: string) => {
    return messages.filter(
      m => m.senderId === contactId && m.receiverId === currentUser.id && !m.isRead
    ).length;
  };

  const handleAddMockContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim()) {
      setModalError("Nama wajib diisi!");
      return;
    }

    if (newContactMethod === "phone") {
      if (!newContactPhone.match(/^[0-9+ ]{8,16}$/)) {
        setModalError("Format nomor handphone tidak valid!");
        return;
      }
    } else {
      if (!newContactEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
        setModalError("Alamat email tidak valid!");
        return;
      }
    }

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: newContactName.trim(),
          phone: newContactMethod === "phone" ? newContactPhone.replace(/\s+/g, "") : undefined,
          email: newContactMethod === "google" ? newContactEmail.toLowerCase().trim() : undefined,
          googleId: newContactMethod === "google" ? `google_${Date.now()}` : undefined,
          avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(newContactName)}`,
          method: newContactMethod
        })
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || "Gagal mendaftarkan kontak baru.");
      }

      // Close modal & reset
      setShowAddContactModal(false);
      setNewContactName("");
      setNewContactPhone("");
      setNewContactEmail("");
      setModalError("");
      onForceRefreshUsers();
    } catch (err: any) {
      setModalError(err.message || "Gagal menghubungi server.");
    }
  };

  return (
    <div id="sidebar-panel" className="w-full md:w-[380px] flex flex-col bg-neutral-900 border-r border-neutral-800 h-full relative">
      {/* Top Header - User Profile Profile Details */}
      <div className="flex items-center justify-between px-4 py-3 bg-neutral-800 border-b border-neutral-700/80">
        <div id="profile-banner-left" className="flex items-center gap-3">
          <div className="relative">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-10 h-10 rounded-full border border-emerald-500/30 object-cover bg-neutral-950"
            />
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border border-neutral-800" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-neutral-100 truncate max-w-[140px]" title={currentUser.name}>
              {currentUser.name}
            </h2>
            <div className="flex items-center gap-1">
              <Shield className="w-3 h-3 text-emerald-400" />
              <span className="text-[10px] text-emerald-400 font-mono tracking-wider">
                {currentUser.phone ? currentUser.phone : "Google Sign-In"}
              </span>
            </div>
          </div>
        </div>

        {/* Header Action Tools */}
        <div className="flex items-center gap-1.5 relative">
          <button
            onClick={onOpenSqlViewer}
            id="sidebar-btn-mysql"
            className="p-2 text-neutral-400 hover:text-emerald-300 hover:bg-neutral-750 rounded-xl transition cursor-pointer"
            title="Lihat Query MySQL"
          >
            <Database className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => setShowAddContactModal(true)}
            id="sidebar-btn-add-friend"
            className="p-2 text-neutral-400 hover:text-emerald-400 hover:bg-neutral-750 rounded-xl transition cursor-pointer"
            title="Daftarkan Kontak Rumah Baru"
          >
            <UserPlus className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-750 rounded-xl transition cursor-pointer"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 top-11 bg-neutral-950 border border-neutral-800 rounded-xl shadow-2xl py-1.5 w-40 z-30">
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onOpenSqlViewer();
                }}
                className="w-full text-left px-4 py-2 text-xs text-neutral-300 hover:bg-neutral-900 hover:text-emerald-400 flex items-center gap-2 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                Query MySQL
              </button>
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  setShowAddContactModal(true);
                }}
                className="w-full text-left px-4 py-2 text-xs text-neutral-300 hover:bg-neutral-900 hover:text-emerald-400 flex items-center gap-2 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Daftar Teman Rumah
              </button>
              <div className="border-t border-neutral-850 my-1" />
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onLogout();
                }}
                className="w-full text-left px-4 py-2 text-xs text-rose-400 hover:bg-rose-950/20 flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar Akun
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Search Input Filter */}
      <div className="p-3 bg-neutral-900 border-b border-neutral-850">
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari kontak teman rumah terdaftar..."
            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl py-2 pl-9 pr-4 text-xs text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-emerald-500 font-medium transition"
          />
          <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Closed Scope Header Advisory banner */}
      <div className="px-4 py-2 bg-neutral-950 flex items-center gap-2 border-b border-neutral-850">
        <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
        <span className="text-[10px] text-neutral-400 truncate tracking-wide">
          Hanya menampilkan {contacts.length} kontak rumah yang sah terdaftar.
        </span>
      </div>

      {/* Contacts Chat list */}
      <div id="contacts-list-arena" className="flex-1 overflow-y-auto divide-y divide-neutral-850/60">
        {filteredContacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <span className="text-neutral-600 text-3xl mb-2">🏘️</span>
            <p className="text-xs text-neutral-400 font-semibold">Belum ada kontak terdaftar</p>
            <p className="text-[10px] text-neutral-500 max-w-[240px] mt-1 mx-auto leading-relaxed">
              Tekan tombol tambah kontak di atas untuk mendaftarkan teman rumah Anda secara instan ke sistem.
            </p>
            <button
              onClick={() => setShowAddContactModal(true)}
              className="mt-3.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Daftarkan Teman Rumah
            </button>
          </div>
        ) : (
          filteredContacts.map(contact => {
            const lastMsg = getLastMessage(contact.id);
            const unreadCount = getUnreadCount(contact.id);
            const isSelected = selectedUserId === contact.id;

            return (
              <div
                key={contact.id}
                id={`contact-item-${contact.id}`}
                onClick={() => onSelectUser(contact)}
                className={`flex items-center gap-3 px-4 py-3.5 cursor-pointer transition ${
                  isSelected
                    ? "bg-neutral-800"
                    : "hover:bg-neutral-850"
                }`}
              >
                {/* Avatar with Status Circle */}
                <div className="relative shrink-0">
                  <img
                    src={contact.avatar}
                    alt={contact.name}
                    className="w-12 h-12 rounded-full border border-neutral-800 object-cover bg-neutral-950"
                  />
                  {contact.isOnline ? (
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-neutral-900" title="Online" />
                  ) : (
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-neutral-600 rounded-full border-2 border-neutral-900" title="Offline" />
                  )}
                </div>

                {/* Info Text Area */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-bold text-neutral-100 truncate">
                      {contact.name}
                    </span>
                    {lastMsg && (
                      <span className="text-[9px] text-neutral-500 font-mono">
                        {new Date(lastMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] text-neutral-400 truncate pr-2 font-medium">
                      {lastMsg ? (
                        lastMsg.type === "text" ? lastMsg.content : 
                        lastMsg.type === "image" ? "📷 Foto" : "🎤 Pesan suara"
                      ) : (
                        <span className="text-neutral-500 italic font-normal">Belum ada obrolan</span>
                      )}
                    </p>
                    
                    {unreadCount > 0 && (
                      <span id={`unread-badge-${contact.id}`} className="min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-neutral-950 font-bold text-[9px] flex items-center justify-center shadow-lg">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Mock Add Contact Modal inside */}
      {showAddContactModal && (
        <div id="add-contact-modal" className="absolute inset-0 bg-neutral-950/90 z-40 flex flex-col justify-center px-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-5 shadow-2xl relative">
            <h3 className="text-md font-bold text-neutral-100 mb-1 flex items-center gap-1.5">
              <UserPlus className="w-4 h-4 text-emerald-400" />
              Daftarkan Teman Rumah
            </h3>
            <p className="text-[10px] text-neutral-400 mb-4 leading-relaxed">
              Daftarkan teman rumah Anda agar nomor mereka tersimpan permanen di database SQL dan terintegrasi langsung di aplikasi ini.
            </p>

            {modalError && (
              <div className="bg-rose-950/40 border border-rose-800/40 text-rose-300 text-[11px] p-2.5 rounded-xl mb-3">
                {modalError}
              </div>
            )}

            {/* Selector Method */}
            <div className="grid grid-cols-2 bg-neutral-950 p-1 rounded-xl border border-neutral-850 mb-4">
              <button
                type="button"
                onClick={() => setNewContactMethod("phone")}
                className={`py-1.5 rounded-lg text-[10px] font-bold tracking-wider transition cursor-pointer ${
                  newContactMethod === "phone" ? "bg-emerald-600 text-white" : "text-neutral-400"
                }`}
              >
                No. Telepon
              </button>
              <button
                type="button"
                onClick={() => setNewContactMethod("google")}
                className={`py-1.5 rounded-lg text-[10px] font-bold tracking-wider transition cursor-pointer ${
                  newContactMethod === "google" ? "bg-emerald-600 text-white" : "text-neutral-400"
                }`}
              >
                Sistem Google
              </button>
            </div>

            <form onSubmit={handleAddMockContact} className="space-y-3">
              <div>
                <label className="block text-[10px] font-semibold text-neutral-400 mb-1">Nama Teman</label>
                <input
                  type="text"
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  placeholder="Contoh: Rian Pratama"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              {newContactMethod === "phone" ? (
                <div>
                  <label className="block text-[10px] font-semibold text-neutral-400 mb-1">No. Handphone</label>
                  <input
                    type="tel"
                    value={newContactPhone}
                    onChange={(e) => setNewContactPhone(e.target.value)}
                    placeholder="Contoh: 0855667788"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-emerald-500 font-mono"
                    required
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-[10px] font-semibold text-neutral-400 mb-1">Email Google</label>
                  <input
                    type="email"
                    value={newContactEmail}
                    onChange={(e) => setNewContactEmail(e.target.value)}
                    placeholder="Contoh: rian.pratama@gmail.com"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-emerald-500 font-mono"
                    required
                  />
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddContactModal(false);
                    setNewContactName("");
                    setNewContactPhone("");
                    setNewContactEmail("");
                    setModalError("");
                  }}
                  className="flex-1 py-2 border border-neutral-800 text-neutral-400 hover:text-white rounded-xl text-xs transition font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Daftarkan Permanen
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
