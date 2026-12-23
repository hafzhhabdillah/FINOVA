import { useState } from 'react'
import {
  ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Bell, ChevronDown,
  ChevronLeft, ChevronRight, CircleHelp, CreditCard, Download, Ellipsis,
  Eye, EyeOff, LayoutDashboard, LogOut, Plus, Search, Settings,
  Sparkles, Target, TrendingUp, Wallet, X
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'
import './App.css'

const weeklyData = [
  { day: 'Sen', income: 420, expense: 180 },
  { day: 'Sel', income: 560, expense: 290 },
  { day: 'Rab', income: 380, expense: 220 },
  { day: 'Kam', income: 690, expense: 310 },
  { day: 'Jum', income: 510, expense: 260 },
  { day: 'Sab', income: 760, expense: 390 },
  { day: 'Min', income: 620, expense: 280 },
]

const transactions = [
  { title: 'Grocery shopping', category: 'Food & Drink', date: 'Hari ini, 10:42', amount: '- Rp245.000', type: 'expense', icon: '🛒' },
  { title: 'Monthly allowance', category: 'Income', date: 'Hari ini, 08:15', amount: '+ Rp1.500.000', type: 'income', icon: '💸' },
  { title: 'Coffee shop', category: 'Food & Drink', date: 'Kemarin, 16:30', amount: '- Rp38.000', type: 'expense', icon: '☕' },
  { title: 'Internet subscription', category: 'Bills & Utilities', date: 'Kemarin, 09:00', amount: '- Rp150.000', type: 'expense', icon: '🌐' },
]

const formatRupiah = (value: string) => value

function App() {
  const [activeNav, setActiveNav] = useState('Overview')
  const [balanceVisible, setBalanceVisible] = useState(true)
  const [showAll, setShowAll] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)

  const navItems = [
    { label: 'Overview', icon: LayoutDashboard },
    { label: 'Transactions', icon: ArrowLeftRight },
    { label: 'My Wallets', icon: Wallet },
    { label: 'Budgets', icon: CreditCard },
    { label: 'Goals', icon: Target },
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="FINOVA home">
          <span className="brand-mark"><Wallet size={20} strokeWidth={2.4} /></span>
          <span>FINOVA<span className="brand-period">.</span></span>
        </a>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} className={activeNav === label ? 'nav-item active' : 'nav-item'} onClick={() => setActiveNav(label)}>
              <Icon size={18} strokeWidth={1.9} />
              <span>{label}</span>
              {label === 'Transactions' && <span className="nav-count">4</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-divider" />
        <div className="workspace-label">PREFERENCES</div>
        <nav className="main-nav">
          <button className="nav-item" onClick={() => setActiveNav('Settings')}><Settings size={18} /><span>Settings</span></button>
          <button className="nav-item" onClick={() => setActiveNav('Help & Support')}><CircleHelp size={18} /><span>Help & Support</span></button>
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><Sparkles size={17} /></div>
            <strong>Make money<br />management easier</strong>
            <p>More insights, better control.</p>
            <button onClick={() => setActiveNav('Explore Premium')}>Explore Premium <ArrowUpRight size={14} /></button>
          </div>
          <button className="profile-row">
            <div className="avatar">HA</div>
            <div className="profile-copy"><strong>Hafidz</strong><span>Personal account</span></div>
            <Ellipsis size={19} className="profile-more" />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={15} /><strong>{activeNav}</strong></div>
          <div className="topbar-actions">
            <button className="icon-button search-button" aria-label="Search"><Search size={18} /></button>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
            <div className="topbar-avatar">HA</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="status-dot" /> YOUR FINANCIAL SPACE</div>
              <h1>Good morning, Hafidz <span className="wave">✦</span></h1>
              <p>Here’s what’s happening with your money today.</p>
            </div>
            <div className="welcome-actions">
              <button className="secondary-button"><Download size={16} /> Export</button>
              <button className="primary-button" onClick={() => setShowAddModal(true)}><Plus size={17} /> Add transaction</button>
            </div>
          </section>

          <section className="summary-grid">
            <article className="summary-card balance-card">
              <div className="card-topline"><span>Total balance</span><button className="subtle-icon" onClick={() => setBalanceVisible(!balanceVisible)} aria-label={balanceVisible ? 'Hide balance' : 'Show balance'}>{balanceVisible ? <Eye size={17} /> : <EyeOff size={17} />}</button></div>
              <div className="balance-amount">{balanceVisible ? 'Rp 8.450.000' : '••••••••••'}</div>
              <div className="balance-foot"><span className="trend-chip"><TrendingUp size={13} /> 8.2%</span><span>vs. last month</span></div>
              <div className="balance-decoration"><span /><span /><span /></div>
            </article>
            <article className="summary-card">
              <div className="card-topline"><span>Total income</span><span className="metric-icon income-icon"><ArrowDownLeft size={17} /></span></div>
              <div className="metric-amount">{balanceVisible ? 'Rp 5.750.000' : '••••••••'}</div>
              <div className="metric-foot"><span className="positive-text">↗ 12.5%</span><span>vs. last month</span></div>
              <div className="mini-bars income-bars"><i /><i /><i /><i /><i /><i /><i /><i /></div>
            </article>
            <article className="summary-card">
              <div className="card-topline"><span>Total expenses</span><span className="metric-icon expense-icon"><ArrowUpRight size={17} /></span></div>
              <div className="metric-amount">{balanceVisible ? 'Rp 2.300.000' : '••••••••'}</div>
              <div className="metric-foot"><span className="positive-text">↘ 4.3%</span><span>vs. last month</span></div>
              <div className="mini-bars expense-bars"><i /><i /><i /><i /><i /><i /><i /><i /></div>
            </article>
          </section>

          <section className="content-grid">
            <article className="panel spending-panel">
              <div className="panel-heading">
                <div><h2>Cash flow</h2><p>Track your income and expenses</p></div>
                <button className="select-button">This week <ChevronDown size={15} /></button>
              </div>
              <div className="chart-legend"><span><i className="legend-income" /> Income</span><span><i className="legend-expense" /> Expenses</span></div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyData} margin={{ top: 10, right: 4, left: -22, bottom: 0 }}>
                    <defs>
                      <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0B9B70" stopOpacity={0.17} /><stop offset="95%" stopColor="#0B9B70" stopOpacity={0} /></linearGradient>
                      <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#E9A46B" stopOpacity={0.15} /><stop offset="95%" stopColor="#E9A46B" stopOpacity={0} /></linearGradient>
                    </defs>
                    <CartesianGrid stroke="#EEF1EF" strokeDasharray="3 5" vertical={false} />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#929B95', fontSize: 11 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#929B95', fontSize: 10 }} tickFormatter={(v) => v === 0 ? '0' : `${v / 1000}jt`} />
                    <Tooltip contentStyle={{ border: '1px solid #E8EEEA', borderRadius: 12, boxShadow: '0 8px 24px #1d39200f', fontSize: 12 }} formatter={(value) => [`Rp ${Number(value).toLocaleString('id-ID')}.000`, '']} />
                    <Area type="monotone" dataKey="income" stroke="#0B9B70" strokeWidth={2.5} fill="url(#incomeFill)" />
                    <Area type="monotone" dataKey="expense" stroke="#E9A46B" strokeWidth={2.5} fill="url(#expenseFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="panel budget-panel">
              <div className="panel-heading"><div><h2>Monthly budget</h2><p>Your spending limit</p></div><button className="more-button" aria-label="More budget options"><Ellipsis size={19} /></button></div>
              <div className="budget-total"><strong>Rp 2.300.000</strong><span>of Rp 4.000.000</span></div>
              <div className="budget-progress"><span /></div>
              <div className="budget-remaining"><span>57.5% used</span><strong>Rp 1.700.000 left</strong></div>
              <div className="budget-divider" />
              <div className="budget-tip"><span className="tip-icon"><Sparkles size={15} /></span><div><strong>Looking good!</strong><p>You’re spending within your monthly budget. Keep it up.</p></div></div>
              <button className="text-link" onClick={() => setActiveNav('Budgets')}>View budget details <ArrowUpRight size={14} /></button>
            </article>
          </section>

          <section className="panel transactions-panel">
            <div className="panel-heading transactions-heading">
              <div><h2>Recent transactions</h2><p>Your latest money movements</p></div>
              <button className="text-link" onClick={() => setShowAll(!showAll)}>{showAll ? 'Show less' : 'View all'} <ArrowUpRight size={14} /></button>
            </div>
            <div className="transaction-table">
              <div className="transaction-header"><span>TRANSACTION</span><span>CATEGORY</span><span>DATE</span><span className="amount-heading">AMOUNT</span></div>
              {(showAll ? [...transactions, ...transactions] : transactions).map((item, index) => (
                <div className="transaction-row" key={index}>
                  <div className="transaction-name"><span className="transaction-emoji">{item.icon}</span><strong>{item.title}</strong></div>
                  <span className="transaction-category">{item.category}</span>
                  <span className="transaction-date">{item.date}</span>
                  <strong className={item.type === 'income' ? 'amount-income' : 'amount-expense'}>{formatRupiah(item.amount)}</strong>
                </div>
              ))}
            </div>
          </section>

          <footer className="page-footer"><span>© 2026 FINOVA. Take control of your finances.</span><span>Made for better money habits <span className="footer-heart">♥</span></span></footer>
        </div>
      </main>

      {showAddModal && <div className="modal-backdrop" onClick={() => setShowAddModal(false)}><div className="add-modal" onClick={(event) => event.stopPropagation()}><div className="modal-heading"><div><span className="eyebrow">QUICK ACTION</span><h2>Add transaction</h2></div><button className="subtle-icon" onClick={() => setShowAddModal(false)} aria-label="Close"><X size={19} /></button></div><p className="modal-copy">The transaction form will be connected to your FINOVA account in the next step.</p><div className="modal-actions"><button className="secondary-button" onClick={() => setShowAddModal(false)}>Close</button><button className="primary-button" onClick={() => setShowAddModal(false)}>Got it</button></div></div></div>}
    </div>
  )
}

export default App
