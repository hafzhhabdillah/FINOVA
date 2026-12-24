import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowDownLeft, ArrowLeftRight, ArrowUpRight, CircleHelp,
  CreditCard, Download, Eye, EyeOff, LayoutDashboard, LogOut,
  Plus, Search, Settings, Target, Wallet, X, Pencil, Trash2, RefreshCw
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'
import './App.css'

const API_URL = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://127.0.0.1:8000/api' : '')).replace(/\/$/, '')

type User = { id: number; name: string; email: string }
type Account = { id: number; name: string; type: string; currency: string; balance: string; is_active: boolean }
type Transaction = {
  id: number; account_id: number; type: 'income' | 'expense'; category: string | null
  description: string | null; amount: string; transaction_date: string
  account?: { id: number; name: string; type: string; currency: string }
}
type ApiPage<T> = { data: T[]; current_page: number; last_page: number }
type Page = 'Overview' | 'Transactions' | 'My Wallets' | 'Budgets' | 'Goals' | 'Settings'

const money = (value: number | string) => new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
}).format(Number(value || 0))

async function api<T>(path: string, token: string | null, options: RequestInit = {}): Promise<T> {\n  if (!API_URL) throw new Error('API FINOVA belum dikonfigurasi di Vercel. Backend Laravel perlu di-deploy dan URL API publik diatur sebagai VITE_API_URL.');
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')
  headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', 'Bearer ' + token)
  const response = await fetch(API_URL + path, { ...options, headers })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = payload.message || Object.values(payload.errors || {}).flat().join(' ') || 'Request gagal. Periksa koneksi API.'
    throw new Error(String(message))
  }
  return payload as T
}

function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('finova_token'))
  const [user, setUser] = useState<User | null>(null)
  const [accounts, setAccounts] = useState<Account[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [page, setPage] = useState<Page>('Overview')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [balanceVisible, setBalanceVisible] = useState(true)
  const [showTransactionForm, setShowTransactionForm] = useState(false)
  const [showAccountForm, setShowAccountForm] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [search, setSearch] = useState('')
  const [authView, setAuthView] = useState<'landing' | 'login' | 'register'>('landing')\n  const [registerName, setRegisterName] = useState('')\n  const [registerEmail, setRegisterEmail] = useState('')\n  const [registerPassword, setRegisterPassword] = useState('')\n  const [registerPasswordConfirmation, setRegisterPasswordConfirmation] = useState('')\n  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [form, setForm] = useState({ account_id: '', type: 'expense', category: 'Food & Drink', description: '', amount: '', transaction_date: new Date().toISOString().slice(0, 10) })
  const [accountForm, setAccountForm] = useState({ name: '', type: 'cash', currency: 'IDR', balance: '0' })

  const loadData = useCallback(async (authToken: string) => {
    setLoading(true)
    setError('')
    try {
      const [me, accountResult, transactionResult] = await Promise.all([
        api<{ user: User }>('/me', authToken),
        api<{ data: Account[] }>('/accounts', authToken),
        api<ApiPage<Transaction>>('/transactions', authToken),
      ])
      setUser(me.user)
      setAccounts(accountResult.data)
      setTransactions(transactionResult.data)
      setToken(authToken)
      localStorage.setItem('finova_token', authToken)
    } catch (e) {
      localStorage.removeItem('finova_token')
      setToken(null)
      setUser(null)
      setError(e instanceof Error ? e.message : 'Gagal memuat data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (token) void loadData(token)
  }, [token, loadData])

  const totals = useMemo(() => ({
    balance: accounts.reduce((sum, item) => sum + Number(item.balance), 0),
    income: transactions.filter(item => item.type === 'income').reduce((sum, item) => sum + Number(item.amount), 0),
    expense: transactions.filter(item => item.type === 'expense').reduce((sum, item) => sum + Number(item.amount), 0),
  }), [accounts, transactions])

  const chartData = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - index))
      const key = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
      return { key, day: date.toLocaleDateString('id-ID', { weekday: 'short' }), income: 0, expense: 0 }
    })
    transactions.forEach(item => {
      const day = days.find(entry => entry.key === item.transaction_date.slice(0, 10))
      if (day) day[item.type] += Number(item.amount)
    })
    return days
  }, [transactions])

  const filteredTransactions = useMemo(() => transactions.filter(item =>
    [item.description, item.category, item.account?.name].join(' ').toLowerCase().includes(search.toLowerCase())
  ), [transactions, search])

  async function handleLogin(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const result = await api<{ token: string }>('/login', null, {
        method: 'POST', body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      })
      await loadData(result.token)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Login gagal.')
    } finally {
      setLoading(false)
    }
  }

  async function handleRegister(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const result = await api<{ token: string }>('/register', null, {
        method: 'POST',
        body: JSON.stringify({
          name: registerName,
          email: registerEmail,
          password: registerPassword,
          password_confirmation: registerPasswordConfirmation,
        }),
      })
      await loadData(result.token)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Registrasi gagal.')
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    try { if (token) await api('/logout', token, { method: 'POST' }) } catch { /* local logout still clears the session */ }
    localStorage.removeItem('finova_token')
    setToken(null); setUser(null); setAccounts([]); setTransactions([])
  }

  function openNewTransaction() {
    setEditingTransaction(null)
    setForm({ account_id: String(accounts.find(item => item.is_active)?.id || ''), type: 'expense', category: 'Food & Drink', description: '', amount: '', transaction_date: new Date().toISOString().slice(0, 10) })
    setShowTransactionForm(true)
  }

  function openEditTransaction(item: Transaction) {
    setEditingTransaction(item)
    setForm({ account_id: String(item.account_id), type: item.type, category: item.category || '', description: item.description || '', amount: String(item.amount), transaction_date: item.transaction_date.slice(0, 10) })
    setShowTransactionForm(true)
  }

  async function saveTransaction(event: FormEvent) {
    event.preventDefault()
    if (!token) return
    setLoading(true); setError('')
    try {
      const payload = { ...form, account_id: Number(form.account_id), amount: Number(form.amount) }
      if (editingTransaction) {
        await api('/transactions/' + editingTransaction.id, token, { method: 'PUT', body: JSON.stringify(payload) })
        setNotice('Transaksi berhasil diperbarui.')
      } else {
        await api('/transactions', token, { method: 'POST', body: JSON.stringify(payload) })
        setNotice('Transaksi berhasil ditambahkan.')
      }
      setShowTransactionForm(false)
      await loadData(token)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal menyimpan transaksi.')
    } finally { setLoading(false) }
  }

  async function deleteTransaction(item: Transaction) {
    if (!token || !window.confirm('Hapus transaksi ini? Saldo akun akan disesuaikan.')) return
    setLoading(true)
    try {
      await api('/transactions/' + item.id, token, { method: 'DELETE' })
      setNotice('Transaksi berhasil dihapus.')
      await loadData(token)
    } catch (e) { setError(e instanceof Error ? e.message : 'Gagal menghapus transaksi.') }
    finally { setLoading(false) }
  }

  async function saveAccount(event: FormEvent) {
    event.preventDefault()
    if (!token) return
    setLoading(true)
    try {
      await api('/accounts', token, { method: 'POST', body: JSON.stringify({ ...accountForm, balance: Number(accountForm.balance) }) })
      setShowAccountForm(false)
      setAccountForm({ name: '', type: 'cash', currency: 'IDR', balance: '0' })
      setNotice('Akun berhasil dibuat.')
      await loadData(token)
    } catch (e) { setError(e instanceof Error ? e.message : 'Gagal membuat akun.') }
    finally { setLoading(false) }
  }

  function exportTransactions() {
    const rows = [['Tanggal', 'Deskripsi', 'Kategori', 'Akun', 'Tipe', 'Nominal'], ...transactions.map(item => [
      item.transaction_date, item.description || '', item.category || '', item.account?.name || '',
      item.type, item.amount,
    ])]
    const csv = rows.map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a'); link.href = url; link.download = 'finova-transactions.csv'; link.click()
    URL.revokeObjectURL(url)
  }

  if (!token) return (
    <div className="public-site">
      <header className="public-header">
        <a className="brand public-brand" href="#home" onClick={e => { e.preventDefault(); setAuthView('landing') }}>
          <span className="brand-mark"><Wallet size={20} /></span><span>FINOVA<span className="brand-period">.</span></span>
        </a>
        <nav className="public-nav"><a href="#features">Features</a><a href="#how-it-works">How it works</a></nav>
        <div className="public-header-actions">
          <button className="public-login" onClick={() => { setError(''); setAuthView('login') }}>Log in</button>
          <button className="primary-button" onClick={() => { setError(''); setAuthView('register') }}>Get started <ArrowUpRight size={15} /></button>
        </div>
      </header>

      {authView === 'landing' && <>
        <main id="home">
          <section className="landing-hero">
            <div className="landing-copy">
              <div className="eyebrow"><span className="status-dot" /> YOUR MONEY, MORE MEANINGFUL</div>
              <h1>Make every<br />money move <span>count.</span></h1>
              <p>Atur pemasukan, pantau pengeluaran, dan capai tujuan finansial dalam satu ruang yang sederhana.</p>
              <div className="landing-actions"><button className="primary-button landing-cta" onClick={() => setAuthView('register')}>Start managing your money <ArrowUpRight size={17} /></button><button className="landing-secondary" onClick={() => setAuthView('login')}>I already have an account</button></div>
              <div className="landing-trust"><span><i /> Personal finance</span><span><i /> Shared expenses</span><span><i /> Clear insights</span></div>
            </div>
            <div className="landing-visual" aria-label="FINOVA finance dashboard preview">
              <div className="visual-glow" />
              <div className="preview-window">
                <div className="preview-top"><span className="preview-logo"><span className="brand-mark"><Wallet size={13} /></span> FINOVA</span><span className="preview-dots">•••</span></div>
                <div className="preview-caption">TOTAL BALANCE</div>
                <div className="preview-balance">Rp 12.850.000</div>
                <div className="preview-change">↗ Your finances at a glance</div>
                <div className="preview-chart"><div className="preview-chart-label"><span>Cash flow</span><small>Last 7 days</small></div><svg viewBox="0 0 420 130" role="img" aria-label="Decorative cash flow chart"><path d="M0 105 C35 90 45 98 75 76 S125 88 155 58 S205 75 235 44 S280 63 310 34 S365 48 420 10" fill="none" stroke="#0B9B70" strokeWidth="3" strokeLinecap="round"/><path d="M0 105 C35 90 45 98 75 76 S125 88 155 58 S205 75 235 44 S280 63 310 34 S365 48 420 10 L420 130 L0 130Z" fill="url(#previewFill)"/><defs><linearGradient id="previewFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B9B70" stopOpacity=".18"/><stop offset="1" stopColor="#0B9B70" stopOpacity="0"/></linearGradient></defs></svg></div>
                <div className="preview-bottom"><div><span className="preview-icon income-preview">↙</span><span><b>Income</b><small>This month</small></span><strong>+ Rp 8,2 jt</strong></div><div><span className="preview-icon expense-preview">↗</span><span><b>Expenses</b><small>This month</small></span><strong>− Rp 3,4 jt</strong></div></div>
              </div>
              <div className="floating-note"><span className="floating-check">✓</span><span><b>Stay on track</b><small>One clear view of your money</small></span></div>
            </div>
          </section>
          <section className="landing-stats"><div><strong>01</strong><span>One place for your finances</span></div><div><strong>02</strong><span>Clearer spending habits</span></div><div><strong>03</strong><span>Goals worth growing toward</span></div></section>
          <section className="landing-features" id="features"><div className="section-intro"><span className="eyebrow">BUILT AROUND YOUR LIFE</span><h2>Less money confusion.<br /><span>More financial clarity.</span></h2><p>Tools sederhana untuk membantu kamu memahami dan mengelola keuangan sehari-hari.</p></div><div className="feature-cards"><article><span className="feature-icon"><ArrowLeftRight size={20}/></span><h3>Track every move</h3><p>Catat pemasukan dan pengeluaran, lalu lihat perubahan saldo akunmu.</p></article><article><span className="feature-icon"><Wallet size={20}/></span><h3>All wallets in one view</h3><p>Pisahkan pencatatan uang tunai, rekening, dan e-wallet dengan rapi.</p></article><article><span className="feature-icon"><Target size={20}/></span><h3>Grow with a goal</h3><p>Bangun kebiasaan finansial yang lebih terarah dengan target yang jelas.</p></article></div></section>
          <section className="landing-bottom-cta" id="how-it-works"><div><span className="eyebrow">A CLEARER WAY FORWARD</span><h2>Your next money decision<br />starts with a better overview.</h2></div><button className="primary-button landing-cta" onClick={() => setAuthView('register')}>Create your free account <ArrowUpRight size={17}/></button></section>
        </main>
        <footer className="public-footer"><a className="brand" href="#home"><span className="brand-mark"><Wallet size={17}/></span><span>FINOVA<span className="brand-period">.</span></span></a><span>Take control. Spend wisely. Grow financially.</span><small>© 2026 FINOVA</small></footer>
      </>}

      {authView !== 'landing' && <main className="auth-screen auth-screen-public">
        <form className="auth-card" onSubmit={authView === 'login' ? handleLogin : handleRegister}>
          <button type="button" className="auth-back" onClick={() => { setError(''); setAuthView('landing') }}>← Back to home</button>
          <div className="brand auth-brand"><span className="brand-mark"><Wallet size={20} /></span><span>FINOVA<span className="brand-period">.</span></span></div>
          <span className="eyebrow">{authView === 'login' ? 'WELCOME BACK' : 'CREATE YOUR ACCOUNT'}</span>
          <h1>{authView === 'login' ? <>Manage your money<br />with clarity.</> : <>Start your financial<br />journey here.</>}</h1>
          <p>{authView === 'login' ? 'Masuk untuk melanjutkan ke ruang keuanganmu.' : 'Buat akun FINOVA untuk mulai mengelola keuanganmu.'}</p>
          {error && <div className="alert error-alert">{error}</div>}
          {authView === 'register' && <label>Nama lengkap<input required maxLength={255} value={registerName} onChange={e => setRegisterName(e.target.value)} placeholder="Nama kamu" /></label>}
          <label>Email<input type="email" required value={authView === 'login' ? loginEmail : registerEmail} onChange={e => authView === 'login' ? setLoginEmail(e.target.value) : setRegisterEmail(e.target.value)} placeholder="nama@email.com" /></label>
          <label>Password<input type="password" minLength={8} required value={authView === 'login' ? loginPassword : registerPassword} onChange={e => authView === 'login' ? setLoginPassword(e.target.value) : setRegisterPassword(e.target.value)} placeholder={authView === 'login' ? 'Password akun' : 'Minimal 8 karakter'} /></label>
          {authView === 'register' && <label>Konfirmasi password<input type="password" minLength={8} required value={registerPasswordConfirmation} onChange={e => setRegisterPasswordConfirmation(e.target.value)} placeholder="Ulangi password" /></label>}
          <button className="primary-button auth-submit" disabled={loading}>{loading ? 'Memproses...' : authView === 'login' ? 'Login ke FINOVA' : 'Create account'}</button>
          <small>{authView === 'login' ? <>Belum punya akun? <button type="button" className="auth-switch" onClick={() => { setError(''); setAuthView('register') }}>Daftar sekarang</button></> : <>Sudah punya akun? <button type="button" className="auth-switch" onClick={() => { setError(''); setAuthView('login') }}>Login</button></>}</small>
        </form>
      </main>}
    </div>
  )

  const navItems = [
    { label: 'Overview' as Page, icon: LayoutDashboard },
    { label: 'Transactions' as Page, icon: ArrowLeftRight },
    { label: 'My Wallets' as Page, icon: Wallet },
    { label: 'Budgets' as Page, icon: CreditCard },
    { label: 'Goals' as Page, icon: Target },
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={e => { e.preventDefault(); setPage('Overview') }}>
          <span className="brand-mark"><Wallet size={20} strokeWidth={2.4} /></span><span>FINOVA<span className="brand-period">.</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon }) => <button key={label} className={page === label ? 'nav-item active' : 'nav-item'} onClick={() => setPage(label)}><Icon size={18} /><span>{label}</span></button>)}
        </nav>
        <div className="sidebar-divider" />
        <div className="workspace-label">PREFERENCES</div>
        <nav className="main-nav">
          <button className={page === 'Settings' ? 'nav-item active' : 'nav-item'} onClick={() => setPage('Settings')}><Settings size={18} /><span>Settings</span></button>
          <button className="nav-item" onClick={() => setNotice('Pusat bantuan akan tersedia pada tahap berikutnya.')}><CircleHelp size={18} /><span>Help & Support</span></button>
        </nav>
        <div className="sidebar-bottom">
          <div className="profile-row profile-clickable"><div className="avatar">{user?.name?.slice(0, 1).toUpperCase() || 'F'}</div><div className="profile-copy"><strong>{user?.name || 'FINOVA User'}</strong><span>{user?.email}</span></div><button className="logout-button" onClick={handleLogout} title="Logout"><LogOut size={17} /></button></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><ArrowUpRight size={14} /><strong>{page}</strong></div>
          <div className="topbar-actions"><button className="icon-button" title="Refresh data" onClick={() => token && loadData(token)}><RefreshCw size={17} /></button><div className="topbar-avatar">{user?.name?.slice(0, 1).toUpperCase() || 'F'}</div></div>
        </header>
        <div className="page-content">
          {error && <div className="alert error-alert">{error}<button onClick={() => setError('')}><X size={15} /></button></div>}
          {notice && <div className="alert success-alert">{notice}<button onClick={() => setNotice('')}><X size={15} /></button></div>}
          {loading && <div className="loading-line">Memuat data FINOVA...</div>}

          {page === 'Overview' && <>
            <section className="welcome-row"><div><div className="eyebrow"><span className="status-dot" /> YOUR FINANCIAL SPACE</div><h1>Halo, {user?.name || 'FINOVA User'} <span className="wave">✦</span></h1><p>Ringkasan keuangan berdasarkan data akun lu.</p></div><div className="welcome-actions"><button className="secondary-button" onClick={exportTransactions}><Download size={16} /> Export CSV</button><button className="primary-button" onClick={openNewTransaction}><Plus size={17} /> Add transaction</button></div></section>
            <section className="summary-grid">
              <article className="summary-card balance-card"><div className="card-topline"><span>Total balance</span><button className="subtle-icon" onClick={() => setBalanceVisible(!balanceVisible)}>{balanceVisible ? <Eye size={17} /> : <EyeOff size={17} />}</button></div><div className="balance-amount">{balanceVisible ? money(totals.balance) : '••••••••'}</div><div className="balance-foot"><span>{accounts.length} akun aktif</span></div></article>
              <article className="summary-card"><div className="card-topline"><span>Total income</span><span className="metric-icon income-icon"><ArrowDownLeft size={17} /></span></div><div className="metric-amount">{balanceVisible ? money(totals.income) : '••••••••'}</div><div className="metric-foot">Total transaksi yang dimuat</div></article>
              <article className="summary-card"><div className="card-topline"><span>Total expenses</span><span className="metric-icon expense-icon"><ArrowUpRight size={17} /></span></div><div className="metric-amount">{balanceVisible ? money(totals.expense) : '••••••••'}</div><div className="metric-foot">Total transaksi yang dimuat</div></article>
            </section>
            <section className="content-grid"><article className="panel spending-panel"><div className="panel-heading"><div><h2>Cash flow</h2><p>Income dan expense 7 hari terakhir</p></div></div><div className="chart-legend"><span><i className="legend-income" /> Income</span><span><i className="legend-expense" /> Expenses</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0B9B70" stopOpacity={0.18} /><stop offset="95%" stopColor="#0B9B70" stopOpacity={0} /></linearGradient><linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#E9A46B" stopOpacity={0.15} /><stop offset="95%" stopColor="#E9A46B" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#EEF1EF" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="day" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} tickFormatter={value => value >= 1000000 ? (value / 1000000).toFixed(1) + 'jt' : value >= 1000 ? (value / 1000).toFixed(0) + 'rb' : String(value)} /><Tooltip formatter={value => money(Number(value))} /><Area type="monotone" dataKey="income" stroke="#0B9B70" fill="url(#incomeFill)" /><Area type="monotone" dataKey="expense" stroke="#E9A46B" fill="url(#expenseFill)" /></AreaChart></ResponsiveContainer></div></article><article className="panel budget-panel"><div className="panel-heading"><div><h2>My wallets</h2><p>Saldo dari semua akun</p></div><button className="text-link" onClick={() => setPage('My Wallets')}>View all</button></div>{accounts.length ? accounts.slice(0, 4).map(account => <div className="wallet-list-row" key={account.id}><span className="wallet-list-icon"><Wallet size={16} /></span><span>{account.name}<small>{account.type}</small></span><strong>{money(account.balance)}</strong></div>) : <p className="empty-copy">Belum ada akun. Buat akun wallet untuk mulai mencatat transaksi.</p>}<button className="text-link" onClick={() => setShowAccountForm(true)}><Plus size={14} /> Add wallet</button></article></section>
            <TransactionTable items={transactions.slice(0, 5)} onEdit={openEditTransaction} onDelete={deleteTransaction} />
          </>}

          {page === 'Transactions' && <><section className="welcome-row"><div><div className="eyebrow">FINANCIAL ACTIVITY</div><h1>Transactions</h1><p>Semua pemasukan dan pengeluaran yang tersimpan.</p></div><button className="primary-button" onClick={openNewTransaction}><Plus size={17} /> Add transaction</button></section><div className="panel list-panel"><div className="list-toolbar"><label className="search-field"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari transaksi..." /></label><button className="secondary-button" onClick={exportTransactions}><Download size={15} /> Export CSV</button></div><TransactionTable items={filteredTransactions} onEdit={openEditTransaction} onDelete={deleteTransaction} /></div></>}

          {page === 'My Wallets' && <><section className="welcome-row"><div><div className="eyebrow">YOUR ACCOUNTS</div><h1>My Wallets</h1><p>Kelola akun dan saldo pencatatan keuangan.</p></div><button className="primary-button" onClick={() => setShowAccountForm(true)}><Plus size={17} /> Add wallet</button></section><section className="wallet-grid">{accounts.map(account => <article className="panel wallet-card" key={account.id}><span className="wallet-list-icon"><Wallet size={19} /></span><h2>{account.name}</h2><p>{account.type.replace('_', ' ')} · {account.currency}</p><strong>{money(account.balance)}</strong><span className={account.is_active ? 'account-status active-status' : 'account-status'}>{account.is_active ? 'Active' : 'Inactive'}</span></article>)}{!accounts.length && <div className="panel empty-state">Belum ada akun. Tambahkan wallet pertama lu.</div>}</section></>}

          {page === 'Budgets' && <FeaturePlaceholder title="Budgets" description="Atur batas pengeluaran bulanan dan pantau pemakaian per kategori." items={['Budget bulanan', 'Batas per kategori', 'Peringatan saat mendekati limit']} />}
          {page === 'Goals' && <FeaturePlaceholder title="Savings Goals" description="Buat target tabungan dan pantau progres pencapaiannya." items={['Target tabungan', 'Kontribusi berkala', 'Progress dan tenggat']} />}
          {page === 'Settings' && <><section className="welcome-row"><div><div className="eyebrow">PREFERENCES</div><h1>Settings</h1><p>Informasi akun yang sedang digunakan.</p></div></section><div className="panel settings-panel"><h2>Profile</h2><p><strong>Nama:</strong> {user?.name}</p><p><strong>Email:</strong> {user?.email}</p><button className="secondary-button" onClick={handleLogout}><LogOut size={15} /> Logout</button></div></>}
          <footer className="page-footer"><span>© 2026 FINOVA. Take control of your finances.</span><span>Personal finance workspace</span></footer>
        </div>
      </main>

      {showTransactionForm && <div className="modal-backdrop" onClick={() => setShowTransactionForm(false)}><form className="add-modal form-modal" onClick={e => e.stopPropagation()} onSubmit={saveTransaction}><div className="modal-heading"><div><span className="eyebrow">QUICK ACTION</span><h2>{editingTransaction ? 'Edit transaction' : 'Add transaction'}</h2></div><button type="button" className="subtle-icon" onClick={() => setShowTransactionForm(false)}><X size={19} /></button></div><label>Transaction type<select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}><option value="expense">Expense</option><option value="income">Income</option></select></label><label>Wallet<select required value={form.account_id} onChange={e => setForm({ ...form, account_id: e.target.value })}><option value="">Pilih akun</option>{accounts.filter(item => item.is_active).map(item => <option key={item.id} value={item.id}>{item.name} · {money(item.balance)}</option>)}</select></label><label>Amount (IDR)<input required min="1" type="number" step="1" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="100000" /></label><label>Category<input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="Food & Drink" /></label><label>Description<input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Contoh: makan siang" /></label><label>Date<input required type="date" value={form.transaction_date} onChange={e => setForm({ ...form, transaction_date: e.target.value })} /></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowTransactionForm(false)}>Cancel</button><button className="primary-button" disabled={loading || !accounts.length}>{loading ? 'Saving...' : 'Save transaction'}</button></div></form></div>}

      {showAccountForm && <div className="modal-backdrop" onClick={() => setShowAccountForm(false)}><form className="add-modal form-modal" onClick={e => e.stopPropagation()} onSubmit={saveAccount}><div className="modal-heading"><div><span className="eyebrow">WALLET</span><h2>Add wallet</h2></div><button type="button" className="subtle-icon" onClick={() => setShowAccountForm(false)}><X size={19} /></button></div><label>Wallet name<input required maxLength={100} value={accountForm.name} onChange={e => setAccountForm({ ...accountForm, name: e.target.value })} placeholder="Dompet Utama" /></label><label>Wallet type<select value={accountForm.type} onChange={e => setAccountForm({ ...accountForm, type: e.target.value })}><option value="cash">Cash</option><option value="bank">Bank</option><option value="e_wallet">E-wallet</option><option value="other">Other</option></select></label><label>Initial balance (IDR)<input required min="0" type="number" value={accountForm.balance} onChange={e => setAccountForm({ ...accountForm, balance: e.target.value })} /></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowAccountForm(false)}>Cancel</button><button className="primary-button" disabled={loading}>Save wallet</button></div></form></div>}
    </div>
  )
}

function TransactionTable({ items, onEdit, onDelete }: { items: Transaction[]; onEdit: (item: Transaction) => void; onDelete: (item: Transaction) => void }) {
  return <section className="panel transactions-panel"><div className="panel-heading transactions-heading"><div><h2>Recent transactions</h2><p>Data tersimpan dari database FINOVA</p></div></div><div className="transaction-table"><div className="transaction-header"><span>TRANSACTION</span><span>CATEGORY</span><span>DATE</span><span className="amount-heading">AMOUNT</span><span /></div>{items.map(item => <div className="transaction-row" key={item.id}><div className="transaction-name"><span className="transaction-emoji">{item.type === 'income' ? '↙' : '↗'}</span><strong>{item.description || item.category || 'Transaction'}</strong></div><span className="transaction-category">{item.category || 'Uncategorized'}</span><span className="transaction-date">{item.transaction_date.slice(0, 10)}</span><strong className={item.type === 'income' ? 'amount-income' : 'amount-expense'}>{item.type === 'income' ? '+' : '−'} {money(item.amount)}</strong><span className="row-actions"><button onClick={() => onEdit(item)} title="Edit"><Pencil size={14} /></button><button onClick={() => onDelete(item)} title="Delete"><Trash2 size={14} /></button></span></div>)}{!items.length && <div className="empty-state">Belum ada transaksi. Tekan Add transaction untuk mencatat pemasukan atau pengeluaran.</div>}</div></section>
}

function FeaturePlaceholder({ title, description, items }: { title: string; description: string; items: string[] }) {
  return <section className="welcome-row"><div><div className="eyebrow">COMING NEXT</div><h1>{title}</h1><p>{description}</p><div className="feature-list">{items.map(item => <span key={item}>• {item}</span>)}</div><p className="muted-note">Bagian ini belum terhubung ke database. Fitur akan dibangun setelah transaksi dan akun stabil.</p></div></section>
}

export default App
