import React, { useState, useRef } from "react";
import { Phone, Mail, User as UserIcon, Shield, Camera, Sparkles, Check } from "lucide-react";
import { User } from "../types";

interface RegistrationProps {
  onRegisterSuccess: (user: User) => void;
}

const PRESET_AVATARS = [
  "Andi", "Budi", "Siti", "Amir", "Susi", "Ronal", "Grace", "Zack", "Dewi"
];

export default function Registration({ onRegisterSuccess }: RegistrationProps) {
  const [method, setMethod] = useState<"phone" | "google">("phone");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [avatarSeed, setAvatarSeed] = useState("Andi");
  const [customAvatar, setCustomAvatar] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError("Ukuran foto maksimal 2MB!");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomAvatar(reader.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Nama lengkap wajib diisi!");
      return;
    }

    if (method === "phone") {
      if (!phone.match(/^[0-9+ ]{8,16}$/)) {
        setError("Format nomor handphone tidak valid (8-16 digit angka)!");
        return;
      }
    } else {
      if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
        setError("Masukkan alamat email Google yang valid!");
        return;
      }
    }

    setLoading(true);
    setError(null);

    const chosenAvatar = customAvatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(avatarSeed)}`;

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: method === "phone" ? phone.replace(/\s+/g, "") : undefined,
          email: method === "google" ? email.toLowerCase().trim() : undefined,
          googleId: method === "google" ? `google_${Date.now()}` : undefined,
          avatar: chosenAvatar,
          method,
        }),
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || "Pendaftaran gagal. Coba lagi.");
      }

      // Successful registration
      onRegisterSuccess(resData.user);
    } catch (err: any) {
      setError(err.message || "Koneksi ke server gagal.");
    } finally {
      setLoading(false);
    }
  };

  const selectPhoto = () => {
    fileInputRef.current?.click();
  };

  return (
    <div id="register-container" className="flex items-center justify-center min-h-screen bg-slate-950 px-4 py-8">
      <div id="register-card" className="w-full max-w-md bg-stone-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 left-1/4 -translate-y-1/2 w-64 h-64 bg-emerald-500/10 blur-3xl rounded-full pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 translate-y-1/2 w-64 h-64 bg-emerald-500/5 blur-3xl rounded-full pointer-events-none" />

        <div className="text-center mb-6 relative z-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mb-3">
            <span className="text-xl font-bold text-emerald-400">Bra</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-100">Daftar Akun Bra Chat</h1>
          <p className="text-xs text-neutral-400 mt-1 max-w-xs mx-auto">
            Grup Privat Khusus Teman Rumah. Anda hanya bisa mengobrol dengan sesama kontak yang terdaftar.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="grid grid-cols-2 bg-neutral-950 p-1 rounded-2xl border border-neutral-800/80 mb-6 relative z-10">
          <button
            type="button"
            id="tab-method-phone"
            onClick={() => { setMethod("phone"); setError(null); }}
            className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer ${
              method === "phone"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/40"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            No. Telepon
          </button>
          <button
            type="button"
            id="tab-method-google"
            onClick={() => { setMethod("google"); setError(null); }}
            className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer ${
              method === "google"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/40"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            Google Mail
          </button>
        </div>

        <form onSubmit={handleRegister} className="space-y-4 relative z-10">
          {error && (
            <div id="register-error-banner" className="bg-rose-950/40 border border-rose-800/50 text-rose-300 text-xs px-3 py-2.5 rounded-xl">
              {error}
            </div>
          )}

          {/* Profile Picture Upload or Selection */}
          <div className="flex flex-col items-center py-2 mb-2">
            <div className="relative group">
              <div className="w-20 h-20 rounded-full border-2 border-emerald-500/30 overflow-hidden bg-neutral-950 flex items-center justify-center">
                {customAvatar ? (
                  <img src={customAvatar} alt="Avatar Kustom" className="w-full h-full object-cover" />
                ) : (
                  <img
                    src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(avatarSeed)}`}
                    alt="Preset Avatar"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <button
                type="button"
                id="btn-upload-photo"
                onClick={selectPhoto}
                className="absolute bottom-0 right-0 p-1.5 bg-emerald-500 border border-neutral-900 rounded-full text-neutral-950 hover:bg-emerald-400 hover:scale-105 active:scale-95 transition cursor-pointer"
                title="Unggah Foto Kustom"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="input-file-avatar"
              />
            </div>

            {!customAvatar && (
              <div className="mt-3 w-full">
                <span className="text-[10px] text-neutral-500 uppercase tracking-widest text-center block mb-2 font-mono">
                  Ganti Ilustrasi Preset
                </span>
                <div className="flex flex-wrap gap-1 justify-center max-w-[280px] mx-auto">
                  {PRESET_AVATARS.map(seed => (
                    <button
                      key={seed}
                      type="button"
                      onClick={() => setAvatarSeed(seed)}
                      className={`text-[10px] px-2 py-1 rounded-md transition border font-mono cursor-pointer ${
                        avatarSeed === seed
                          ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-300"
                          : "bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white"
                      }`}
                    >
                      {seed}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {customAvatar && (
              <button
                type="button"
                onClick={() => setCustomAvatar(null)}
                className="text-[10px] text-rose-400 hover:text-rose-300 mt-2 hover:underline cursor-pointer"
              >
                Hapus & ganti ilustrasi preset
              </button>
            )}
          </div>

          {/* Form Fields */}
          <div className="space-y-3">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-neutral-400 mb-1">
                Nama Lengkap / Panggilan
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Andi Wijaya"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-emerald-500 font-medium transition"
                  required
                />
              </div>
            </div>

            {method === "phone" ? (
              <div>
                <label htmlFor="reg-phone" className="block text-xs font-semibold text-neutral-400 mb-1">
                  Nomor Telepon Handphone
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Contoh: 08123456789 atau 628123..."
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-emerald-500 font-mono transition"
                    required
                  />
                </div>
              </div>
            ) : (
              <div>
                <label htmlFor="reg-email" className="block text-xs font-semibold text-neutral-400 mb-1">
                  Email Akun Google
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Contoh: andi.wijaya@gmail.com"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-emerald-500 font-mono transition"
                    required
                  />
                </div>
                <div className="mt-1 flex items-center gap-1.5 px-1">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span className="text-[10px] text-neutral-500">
                    Sistem akan mensimulasikan login aman Google Sign-In secara langsung.
                  </span>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            id="btn-register-submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 disabled:opacity-50 text-white font-bold py-3 rounded-2xl transition shadow-lg shadow-emerald-950/20 flex items-center justify-center gap-2 mt-2 cursor-pointer"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Mendaftarkan Kontak...
              </span>
            ) : (
              <>
                <Check className="w-4 h-4" />
                Daftar & Masuk ke Bra Chat
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-neutral-800 flex items-center justify-center gap-2 text-[10px] text-neutral-500 uppercase tracking-widest font-mono">
          <Shield className="w-3.5 h-3.5 text-emerald-500" />
          <span>Closed Group Security Verified</span>
        </div>
      </div>
    </div>
  );
}
