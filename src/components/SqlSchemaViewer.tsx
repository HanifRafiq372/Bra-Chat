import React, { useState } from "react";
import { Copy, Check, Database, Sparkles } from "lucide-react";

export default function SqlSchemaViewer() {
  const [copied, setCopied] = useState<string | null>(null);

  const queries = {
    database: `CREATE DATABASE IF NOT EXISTS \`bra_chat\` 
DEFAULT CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;
USE \`bra_chat\`;`,
    users: `CREATE TABLE IF NOT EXISTS \`users\` (
  \`id\` VARCHAR(100) NOT NULL,
  \`name\` VARCHAR(150) NOT NULL,
  \`phone\` VARCHAR(30) DEFAULT NULL,
  \`email\` VARCHAR(150) DEFAULT NULL,
  \`avatar\` LONGTEXT DEFAULT NULL, -- URL Gambar Base64 Profil Anda
  \`register_method\` ENUM('phone', 'google') NOT NULL,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`idx_phone\` (\`phone\`),
  UNIQUE KEY \`idx_email\` (\`email\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
    messages: `CREATE TABLE IF NOT EXISTS \`messages\` (
  \`id\` VARCHAR(100) NOT NULL,
  \`sender_id\` VARCHAR(100) NOT NULL,
  \`receiver_id\` VARCHAR(100) NOT NULL,
  \`type\` ENUM('text', 'image', 'audio') NOT NULL DEFAULT 'text',
  \`content\` LONGTEXT NOT NULL, -- Teks atau Base64 Gambar/Audio
  \`timestamp\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  \`is_read\` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (\`id\`),
  CONSTRAINT \`fk_messages_sender\` FOREIGN KEY (\`sender_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`fk_messages_receiver\` FOREIGN KEY (\`receiver_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
    calls: `CREATE TABLE IF NOT EXISTS \`calls\` (
  \`id\` VARCHAR(100) NOT NULL,
  \`caller_id\` VARCHAR(100) NOT NULL,
  \`receiver_id\` VARCHAR(100) NOT NULL,
  \`status\` ENUM('ringing', 'accepted', 'declined', 'ended', 'idle') NOT NULL,
  \`type\` ENUM('voice', 'video') NOT NULL,
  \`timestamp\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  CONSTRAINT \`fk_calls_caller\` FOREIGN KEY (\`caller_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`fk_calls_receiver\` FOREIGN KEY (\`receiver_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleCopyAll = () => {
    const allText = `-- BRA CHAT COMPLETE DDL/SCHEMA\n\n` + 
      queries.database + "\n\n" + 
      queries.users + "\n\n" + 
      queries.messages + "\n\n" + 
      queries.calls;
    copyToClipboard(allText, "all");
  };

  return (
    <div id="sql-viewer-card" className="bg-slate-900 border border-slate-700/60 rounded-2xl p-6 text-white shadow-2xl overflow-y-auto max-h-[85vh] w-full">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <Database className="w-6 h-6 text-emerald-400" />
          <div>
            <h3 className="font-bold text-lg text-emerald-300">Integrasi MySQL & XAMPP</h3>
            <p className="text-xs text-slate-400">Query SQL Pembuatan Database & Relasi Tabel Permanen</p>
          </div>
        </div>
        <button
          onClick={handleCopyAll}
          id="btn-copy-all-sql"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-xs font-semibold transition cursor-pointer"
        >
          {copied === "all" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied === "all" ? "Tersalin!" : "Salin Semua Query"}
        </button>
      </div>

      <div className="text-sm space-y-4 mb-6 text-slate-300 bg-slate-800/40 p-4 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2 text-amber-300 font-semibold text-xs uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          <span>Panduan Deployment XAMPP:</span>
        </div>
        <ol className="list-decimal list-inside space-y-1.5 text-xs">
          <li>Buka <strong className="text-slate-100">XAMPP Control Panel</strong> di PC Anda dan jalankan module Apache dan MySQL.</li>
          <li>Buka link phpMyAdmin Anda: <code className="text-emerald-300 bg-slate-900 px-1 py-0.5 rounded">http://localhost/phpmyadmin</code></li>
          <li>Klik menu bagian atas <strong className="text-slate-100">SQL</strong>.</li>
          <li>Salin dan masukkan semua query di bawah ini, lalu jalankan tombol <strong className="text-slate-100">Go / Kirim</strong>.</li>
          <li>User baru, pesan, dan panggilan akan disimpan secara sinkron & relasional.</li>
        </ol>
      </div>

      {/* Database Schema Code Blocks */}
      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-center bg-slate-950 px-4 py-2 rounded-t-lg border-t border-x border-slate-800">
            <span className="text-xs font-mono text-emerald-400">1. Setup Database</span>
            <button
              onClick={() => copyToClipboard(queries.database, "db")}
              className="text-slate-400 hover:text-white transition cursor-pointer"
              title="Salin query"
            >
              {copied === "db" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <pre className="bg-slate-950/70 text-slate-300 p-4 rounded-b-lg border-b border-x border-slate-800 text-xs font-mono overflow-x-auto whitespace-pre">
            {queries.database}
          </pre>
        </div>

        <div>
          <div className="flex justify-between items-center bg-slate-950 px-4 py-2 rounded-t-lg border-t border-x border-slate-800">
            <span className="text-xs font-mono text-emerald-400">2. Tabel Users (Registrasi Permanen)</span>
            <button
              onClick={() => copyToClipboard(queries.users, "users")}
              className="text-slate-400 hover:text-white transition cursor-pointer"
              title="Salin query"
            >
              {copied === "users" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <pre className="bg-slate-950/70 text-slate-300 p-4 rounded-b-lg border-b border-x border-slate-800 text-xs font-mono overflow-x-auto whitespace-pre">
            {queries.users}
          </pre>
        </div>

        <div>
          <div className="flex justify-between items-center bg-slate-950 px-4 py-2 rounded-t-lg border-t border-x border-slate-800">
            <span className="text-xs font-mono text-emerald-400">3. Tabel Messages (Chat Riwayat)</span>
            <button
              onClick={() => copyToClipboard(queries.messages, "messages")}
              className="text-slate-400 hover:text-white transition cursor-pointer"
              title="Salin query"
            >
              {copied === "messages" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <pre className="bg-slate-950/70 text-slate-300 p-4 rounded-b-lg border-b border-x border-slate-800 text-xs font-mono overflow-x-auto whitespace-pre">
            {queries.messages}
          </pre>
        </div>

        <div>
          <div className="flex justify-between items-center bg-slate-950 px-4 py-2 rounded-t-lg border-t border-x border-slate-800">
            <span className="text-xs font-mono text-emerald-400">4. Tabel Calls (Panggilan Suara)</span>
            <button
              onClick={() => copyToClipboard(queries.calls, "calls")}
              className="text-slate-400 hover:text-white transition cursor-pointer"
              title="Salin query"
            >
              {copied === "calls" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <pre className="bg-slate-950/70 text-slate-300 p-4 rounded-b-lg border-b border-x border-slate-800 text-xs font-mono overflow-x-auto whitespace-pre">
            {queries.calls}
          </pre>
        </div>
      </div>
    </div>
  );
}
