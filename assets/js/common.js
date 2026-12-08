/* =========================================================
   MY Financials – Prototype
   Helper bersama: konfigurasi Tailwind, format angka,
   penyimpanan localStorage, dan navigasi (shell).
   ========================================================= */

// ---------- Konfigurasi Tailwind (Play CDN) ----------
if (window.tailwind) {
  tailwind.config = {
    theme: {
      extend: {
        fontFamily: { sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
        colors: {
          brand: {
            50: '#ecfdf5', 100: '#d1fae5', 200: '#a7f3d0', 300: '#6ee7b7', 400: '#34d399',
            500: '#10b981', 600: '#059669', 700: '#047857', 800: '#065f46', 900: '#064e3b', 950: '#022c22'
          },
          gold: { 400: '#fbbf24', 500: '#f59e0b' }
        },
        boxShadow: { soft: '0 1px 2px rgba(15,23,42,.04), 0 8px 24px -12px rgba(15,23,42,.12)' }
      }
    }
  };
}

// ---------- Format ----------
const MF = {
  rupiah(n, opts = {}) {
    const v = Number(n) || 0;
    const s = new Intl.NumberFormat('id-ID', { maximumFractionDigits: opts.decimals ?? 0, minimumFractionDigits: opts.decimals ?? 0 }).format(Math.abs(v));
    return (v < 0 ? '-' : '') + 'Rp ' + s;
  },
  num(n, d = 0) {
    return new Intl.NumberFormat('id-ID', { maximumFractionDigits: d }).format(Number(n) || 0);
  },
  pct(n, d = 1) {
    if (!isFinite(n)) return '–';
    return new Intl.NumberFormat('id-ID', { maximumFractionDigits: d }).format(n) + '%';
  },
  date(iso) {
    if (!iso) return '';
    return new Date(iso + 'T00:00:00').toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  },
  monthLabel(ym) {
    const [y, m] = ym.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  },
  monthShort(ym) {
    const [y, m] = ym.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('id-ID', { month: 'short' });
  },
  today() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  },
  uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  },

  // ---------- Penyimpanan ----------
  load(key, fallback) {
    try {
      const raw = localStorage.getItem('mf:' + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  },
  save(key, value) {
    localStorage.setItem('mf:' + key, JSON.stringify(value));
  },

  // ---------- Unduh CSV ----------
  downloadCSV(filename, rows) {
    const csv = rows.map(r => r.map(c => {
      const s = String(c ?? '');
      return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(',')).join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }
};

// ---------- Toast global (Alpine store) ----------
document.addEventListener('alpine:init', () => {
  Alpine.store('toast', {
    items: [],
    show(msg, type = 'success') {
      const id = MF.uid();
      this.items.push({ id, msg, type });
      setTimeout(() => { this.items = this.items.filter(t => t.id !== id); }, 2800);
    }
  });
});

// ---------- Shell: header navigasi + footer ----------
MF.renderShell = function (active) {
  const links = [
    { id: 'home', href: 'index.html', label: 'Beranda', icon: 'fa-house' },
    { id: 'fhcu', href: 'fhcu.html', label: 'Cek Kesehatan (FHCU)', icon: 'fa-heart-pulse' },
    { id: 'catat', href: 'pencatatan.html', label: 'Pencatatan Keuangan', icon: 'fa-book' },
    { id: 'hpp', href: 'hpp.html', label: 'Kalkulator HPP', icon: 'fa-calculator' }
  ];
  const item = (l, mobile) => {
    const on = l.id === active;
    const base = mobile
      ? 'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium '
      : 'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ';
    const cls = on ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900';
    return `<a href="${l.href}" class="${base}${cls}"><i class="fa-solid ${l.icon} w-4 text-center"></i><span>${l.label}</span></a>`;
  };

  const header = document.getElementById('mf-header');
  if (header) {
    header.outerHTML = `
    <header x-data="{ open:false }" class="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur print:hidden">
      <div class="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <a href="index.html" class="flex items-center gap-2.5">
          <span class="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-soft">
            <i class="fa-solid fa-chart-pie"></i>
          </span>
          <span class="leading-tight">
            <span class="block text-base font-extrabold tracking-tight text-slate-900">MY <span class="text-brand-600">Financials</span></span>
            <span class="block text-[10px] font-medium uppercase tracking-widest text-slate-400">Simulasi Produk</span>
          </span>
        </a>
        <nav class="hidden items-center gap-1 lg:flex">${links.map(l => item(l, false)).join('')}</nav>
        <button @click="open=!open" class="grid h-10 w-10 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Menu">
          <span x-show="!open"><i class="fa-solid fa-bars"></i></span>
          <span x-show="open" x-cloak><i class="fa-solid fa-xmark"></i></span>
        </button>
      </div>
      <div x-show="open" x-cloak x-transition class="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
        <nav class="grid gap-1">${links.map(l => item(l, true)).join('')}</nav>
      </div>
    </header>`;
  }

  const footer = document.getElementById('mf-footer');
  if (footer) {
    footer.outerHTML = `
    <footer class="mt-16 border-t border-slate-200 bg-white print:hidden">
      <div class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6">
        <p>&copy; ${new Date().getFullYear()} MY Financials &middot; Prototype simulasi produk</p>
        <p><i class="fa-solid fa-lock mr-1"></i>Data tersimpan di peramban Anda (localStorage), tidak dikirim ke server.</p>
      </div>
    </footer>
    <div class="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col gap-2 print:hidden" x-data>
      <template x-for="t in $store.toast.items" :key="t.id">
        <div x-transition class="pointer-events-auto flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg"
             :class="t.type==='error' ? 'bg-rose-600' : (t.type==='info' ? 'bg-slate-800' : 'bg-brand-600')">
          <span x-text="t.msg"></span>
        </div>
      </template>
    </div>`;
  }
};
