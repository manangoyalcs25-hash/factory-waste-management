import { useState, useEffect } from 'react';
import {
  Activity, Bell, Building2, ChartNoAxesColumn, ChevronDown, ClipboardList,
  Factory, FileText, Handshake, Home, Leaf, Menu, Package, Recycle, Search,
  Settings, ShoppingCart, Truck, X, ArrowUpRight, Sprout, Globe2, Plus, Trash2, CheckCircle
} from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from 'recharts';
import { api } from './api';
import type { KpiData, TrendItem, IndustryBreakdownItem, OrderItem, CompanyItem, InventoryItem } from './api';

const nav = [
  { label: 'Overview', icon: Home },
  { label: 'Companies', icon: Building2 },
  { label: 'Inventory', icon: Package },
  { label: 'Marketplace', icon: ShoppingCart },
  { label: 'Quotations', icon: FileText },
  { label: 'Orders', icon: ClipboardList },
  { label: 'Logistics', icon: Truck },
  { label: 'Recycling', icon: Recycle },
  { label: 'Analytics', icon: ChartNoAxesColumn },
  { label: 'Notifications', icon: Bell, count: 3 },
  { label: 'Settings', icon: Settings }
];

const initialTrend: TrendItem[] = [
  { month: 'Jan', waste: 1600, reused: 1050 },
  { month: 'Feb', waste: 2000, reused: 1450 },
  { month: 'Mar', waste: 2300, reused: 1750 },
  { month: 'Apr', waste: 2100, reused: 1600 },
  { month: 'May', waste: 2450, reused: 2050 },
  { month: 'Jun', waste: 2800, reused: 2350 }
];

const initialOrders: OrderItem[] = [
  { id: '1', orderNumber: 'ORD-1024', materialName: 'Cotton Fabric Scraps', quantity: 500, unit: 'kg', status: 'Delivered', deliveryDate: 'Apr 28, 2026', totalPrice: 22500 },
  { id: '2', orderNumber: 'ORD-1025', materialName: 'Polyester Yarn Waste', quantity: 300, unit: 'kg', status: 'In Transit', deliveryDate: 'Apr 29, 2026', totalPrice: 18000 },
  { id: '3', orderNumber: 'ORD-1026', materialName: 'Mixed Textile Waste', quantity: 200, unit: 'kg', status: 'Pending', deliveryDate: 'Apr 30, 2026', totalPrice: 5000 }
];

const initialCompanies: CompanyItem[] = [
  { id: '1', name: 'EcoTextiles Manufacturing', type: 'GENERATOR', industry: 'Textile', address: 'Industrial Sector 4, Gujarat', phone: '+91 98765 43210', email: 'contact@ecotextiles.com', verified: true },
  { id: '2', name: 'PolyMelt Circular Plastics', type: 'RECYCLER', industry: 'Plastic', address: 'Plot 12, EcoPark, Maharashtra', phone: '+91 98765 43211', email: 'hello@polymelt.com', verified: true },
  { id: '3', name: 'Apex Synthetic Mills', type: 'BOTH', industry: 'Textile', address: 'Green Zone, Tamil Nadu', phone: '+91 98765 43212', email: 'info@apexmills.com', verified: true }
];

const initialInventory: InventoryItem[] = [
  { id: '1', title: 'Cotton Fabric Scraps', category: 'Textile', quantity: 1250, unit: 'kg', pricePerUnit: 45, status: 'AVAILABLE', description: '100% white cotton offcuts from spinning mill.' },
  { id: '2', title: 'Polyester Yarn Waste', category: 'Textile', quantity: 850, unit: 'kg', pricePerUnit: 60, status: 'AVAILABLE', description: 'Clean post-industrial synthetic filament waste.' },
  { id: '3', title: 'Mixed Textile Waste', category: 'Textile', quantity: 2100, unit: 'kg', pricePerUnit: 25, status: 'AVAILABLE', description: 'Blended poly-cotton cuttings suitable for recycling.' },
  { id: '4', title: 'HDPE Injection Mold Scrap', category: 'Plastic', quantity: 1400, unit: 'kg', pricePerUnit: 75, status: 'AVAILABLE', description: 'High-density polyethylene clean regrind.' }
];

const initialPie: IndustryBreakdownItem[] = [
  { name: 'Textile', value: 45, color: '#00c878' },
  { name: 'Plastic', value: 30, color: '#69e89a' },
  { name: 'Other', value: 25, color: '#c7d4d5' }
];

function App() {
  const [active, setActive] = useState('Overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [backendOnline, setBackendOnline] = useState(false);

  // Data states
  const [kpi, setKpi] = useState<KpiData>({
    totalWasteManaged: '2,450 MT',
    materialReused: '1,820 MT',
    reuseRate: '74%',
    co2Impact: '620 MT',
    activePartners: 3,
    totalOrders: 3,
    inventoryCount: 4
  });
  const [trend, setTrend] = useState<TrendItem[]>(initialTrend);
  const [pie, setPie] = useState<IndustryBreakdownItem[]>(initialPie);
  const [orders, setOrders] = useState<OrderItem[]>(initialOrders);
  const [companies, setCompanies] = useState<CompanyItem[]>(initialCompanies);
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedOrderStatus, setSelectedOrderStatus] = useState<string>('All');

  // Modals
  const [modalType, setModalType] = useState<'company' | 'inventory' | 'order' | null>(null);

  // Form states
  const [compForm, setCompForm] = useState({ name: '', type: 'GENERATOR', industry: 'Textile', address: '', phone: '', email: '', verified: true });
  const [invForm, setInvForm] = useState({ title: '', category: 'Textile', quantity: '', unit: 'kg', pricePerUnit: '', description: '' });
  const [orderForm, setOrderForm] = useState({ materialName: '', quantity: '', unit: 'kg', totalPrice: '', status: 'Pending', deliveryDate: '' });

  // Load from backend on start
  useEffect(() => {
    async function loadBackend() {
      try {
        const metricsData = await api.getMetrics();
        if (metricsData?.kpi) setKpi(metricsData.kpi);
        if (metricsData?.trend?.length) setTrend(metricsData.trend);
        if (metricsData?.industryBreakdown?.length) setPie(metricsData.industryBreakdown);
        setBackendOnline(true);
      } catch (e) {
        setBackendOnline(false);
      }

      try {
        const compData = await api.getCompanies();
        if (compData?.length) setCompanies(compData);
      } catch (e) {}

      try {
        const invData = await api.getInventory();
        if (invData?.length) setInventory(invData);
      } catch (e) {}

      try {
        const ordersData = await api.getOrders();
        if (ordersData?.length) setOrders(ordersData);
      } catch (e) {}
    }
    loadBackend();
  }, []);

  // Handlers for Company CRUD
  const handleAddCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compForm.name.trim()) return;
    const newComp: CompanyItem = {
      id: String(Date.now()),
      name: compForm.name,
      type: compForm.type,
      industry: compForm.industry,
      address: compForm.address,
      phone: compForm.phone,
      email: compForm.email,
      verified: compForm.verified
    };

    setCompanies(prev => [newComp, ...prev]);
    setModalType(null);
    setCompForm({ name: '', type: 'GENERATOR', industry: 'Textile', address: '', phone: '', email: '', verified: true });

    try {
      if (backendOnline) {
        const created = await api.addCompany(newComp);
        if (created?.id) {
          setCompanies(prev => prev.map(c => c.id === newComp.id ? created : c));
        }
      }
    } catch (err) {
      console.warn('API sync warning:', err);
    }
  };

  const handleDeleteCompany = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this company partner?')) return;
    setCompanies(prev => prev.filter(c => c.id !== id));
    try {
      if (backendOnline) await api.deleteCompany(id);
    } catch (err) {
      console.warn('API sync warning:', err);
    }
  };

  // Handlers for Inventory CRUD
  const handleAddInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invForm.title.trim() || !invForm.quantity) return;
    const newItem: InventoryItem = {
      id: String(Date.now()),
      title: invForm.title,
      category: invForm.category,
      quantity: Number(invForm.quantity),
      unit: invForm.unit,
      pricePerUnit: Number(invForm.pricePerUnit) || 0,
      description: invForm.description,
      status: 'AVAILABLE'
    };

    setInventory(prev => [newItem, ...prev]);
    setModalType(null);
    setInvForm({ title: '', category: 'Textile', quantity: '', unit: 'kg', pricePerUnit: '', description: '' });

    try {
      if (backendOnline) {
        const created = await api.addInventory(newItem);
        if (created?.id) {
          setInventory(prev => prev.map(i => i.id === newItem.id ? created : i));
        }
      }
    } catch (err) {
      console.warn('API sync warning:', err);
    }
  };

  const handleDeleteInventory = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to remove this waste material?')) return;
    setInventory(prev => prev.filter(i => i.id !== id));
    try {
      if (backendOnline) await api.deleteInventory(id);
    } catch (err) {
      console.warn('API sync warning:', err);
    }
  };

  // Handlers for Order CRUD
  const handleAddOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderForm.materialName.trim() || !orderForm.quantity) return;
    const newOrd: OrderItem = {
      id: String(Date.now()),
      orderNumber: `ORD-${1000 + orders.length + 1}`,
      materialName: orderForm.materialName,
      quantity: Number(orderForm.quantity),
      unit: orderForm.unit,
      totalPrice: Number(orderForm.totalPrice) || 0,
      status: orderForm.status,
      deliveryDate: orderForm.deliveryDate || 'Scheduled'
    };

    setOrders(prev => [newOrd, ...prev]);
    setModalType(null);
    setOrderForm({ materialName: '', quantity: '', unit: 'kg', totalPrice: '', status: 'Pending', deliveryDate: '' });

    try {
      if (backendOnline) {
        const created = await api.createOrder({
          materialName: newOrd.materialName,
          quantity: newOrd.quantity,
          unit: newOrd.unit,
          totalPrice: newOrd.totalPrice,
          deliveryDate: newOrd.deliveryDate || undefined
        });
        if (created?.id) {
          setOrders(prev => prev.map(o => o.id === newOrd.id ? created : o));
        }
      }
    } catch (err) {
      console.warn('API sync warning:', err);
    }
  };

  const handleDeleteOrder = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this order?')) return;
    setOrders(prev => prev.filter(o => o.id !== id));
    try {
      if (backendOnline) await api.deleteOrder(id);
    } catch (err) {
      console.warn('API sync warning:', err);
    }
  };

  const handleUpdateOrderStatus = async (id: string, newStatus: string) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
    try {
      if (backendOnline) await api.updateOrderStatus(id, newStatus);
    } catch (err) {
      console.warn('API sync warning:', err);
    }
  };

  const pageTitle = active === 'Overview' ? 'Factory Waste Management' : active;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Recycle size={38} /></div>
          <div><b>Factory Waste</b><b>Management</b></div>
          <button className="close-menu" onClick={() => setMobileOpen(false)}><X /></button>
        </div>
        <nav className="nav-list">
          {nav.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                className={`nav-item ${active === item.label ? 'active' : ''}`}
                onClick={() => { setActive(item.label); setMobileOpen(false); }}
              >
                <Icon size={21} />
                <span>{item.label}</span>
                {item.count && <i>{item.count}</i>}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-promo">
          <div className="promo-icon"><Sprout size={38} /></div>
          <strong>Together for a<br />Greener Tomorrow</strong>
          <span>Reduce · Reuse · Recycle</span>
        </div>
        <div className="sidebar-foot">CIRCULAR INDUSTRY <span>v1.0 MVP</span></div>
      </aside>

      {mobileOpen && <button className="scrim" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)}><Menu /></button>
          <div className="searchbox">
            <Search size={21} />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search materials, companies, orders..."
            />
          </div>
          
          <div className={`backend-badge ${backendOnline ? '' : 'offline'}`}>
            <i /> {backendOnline ? 'API Connected (SQLite)' : 'Offline (Local Sync)'}
          </div>

          <button className="icon-button notification"><Bell /><em>3</em></button>
          <button className="profile">
            <div className="avatar">A</div>
            <span>Admin</span>
            <ChevronDown size={17} />
          </button>
        </header>

        {/* OVERVIEW TAB */}
        {active === 'Overview' && (
          <>
            <section className="hero">
              <div className="hero-content">
                <div className="eyebrow"><span /> INDUSTRIAL CIRCULAR ECONOMY</div>
                <h1>Factory Waste<br />Management</h1>
                <p>Turning Industrial Waste into<br />Valuable Resources</p>
                <div className="hero-pills">
                  <span><Leaf size={16} /> Sustainable Industry</span>
                  <span><Recycle size={17} /> Circular Economy</span>
                </div>
              </div>
              <div className="hero-caption"><Globe2 size={16} /> A connected future for industry</div>
            </section>

            <section className="kpi-grid">
              <Kpi icon={<Recycle />} value={kpi.totalWasteManaged} label="Total Waste Managed" change="+12%" />
              <Kpi icon={<Leaf />} value={kpi.materialReused} label="Material Reused" change="+18%" />
              <Kpi icon={<span className="co2">CO₂</span>} value={kpi.co2Impact} label="Estimated CO₂ Impact" change="+15%" />
              <Kpi icon={<Handshake />} value={String(companies.length || kpi.activePartners)} label="Active Partners" change="+10%" />
            </section>

            <section className="analytics-grid">
              <div className="panel performance">
                <div className="panel-heading">
                  <h2><Activity /> Circular Economy Performance</h2>
                  <button className="period">Last 6 Months <ChevronDown size={15} /></button>
                </div>
                <div className="performance-body">
                  <div className="reuse-ring">
                    <div>
                      <b>{kpi.reuseRate}</b>
                      <span>Reuse Rate</span>
                    </div>
                  </div>
                  <div className="line-chart">
                    <div className="chart-legend">
                      <span><i className="legend-white" /> Waste Generated</span>
                      <span><i className="legend-green" /> Material Reused</span>
                    </div>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trend} margin={{ top: 12, right: 8, left: -22, bottom: 0 }}>
                        <defs>
                          <linearGradient id="wasteFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#d8e5e6" stopOpacity={0.18} />
                            <stop offset="100%" stopColor="#d8e5e6" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="reuseFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#20d879" stopOpacity={0.24} />
                            <stop offset="100%" stopColor="#20d879" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#244449" strokeDasharray="3 4" />
                        <XAxis dataKey="month" tick={{ fill: '#c6d4d5', fontSize: 12 }} axisLine={{ stroke: '#426168' }} tickLine={false} />
                        <YAxis tick={{ fill: '#aababb', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background: '#082326', border: '1px solid #28604c', borderRadius: 10, color: '#fff' }} />
                        <Area type="monotone" dataKey="waste" stroke="#d9e4e4" strokeWidth={2.5} fill="url(#wasteFill)" />
                        <Area type="monotone" dataKey="reused" stroke="#37e47f" strokeWidth={2.5} fill="url(#reuseFill)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="panel breakdown">
                <div className="panel-heading"><h2><Factory /> Industry Breakdown</h2></div>
                <div className="breakdown-body">
                  <div className="donut">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pie} dataKey="value" innerRadius="62%" outerRadius="88%" paddingAngle={1} stroke="none">
                          {pie.map(p => <Cell key={p.name} fill={p.color} />)}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <strong>100%</strong>
                  </div>
                  <div className="pie-legend">
                    {pie.map(p => (
                      <div key={p.name}>
                        <i style={{ background: p.color }} />
                        <span>{p.name}</span>
                        <b>{p.value}%</b>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="bottom-grid">
              <div className="panel orders-panel">
                <div className="panel-heading">
                  <h2><ShoppingCart /> Recent Orders</h2>
                  <button className="view-all" onClick={() => setActive('Orders')}>View All <ArrowUpRight size={17} /></button>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Material</th>
                        <th>Quantity</th>
                        <th>Status</th>
                        <th>Delivery Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 5).map(o => (
                        <tr key={o.id}>
                          <td><strong>{o.orderNumber}</strong></td>
                          <td>{o.materialName}</td>
                          <td>{o.quantity} {o.unit}</td>
                          <td><span className={`status ${o.status.toLowerCase().replace(' ', '-')}`}>{o.status}</span></td>
                          <td>{o.deliveryDate || 'Pending'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="sustain-card">
                <div className="sustain-copy">
                  <div className="sustain-symbol"><Leaf size={32} /></div>
                  <h2>Sustainability<br />Dashboard</h2>
                  <p>Track your environmental<br />impact and contribution.</p>
                  <button onClick={() => setActive('Analytics')}>View Details <ArrowUpRight size={17} /></button>
                </div>
                <div className="glass-orb"><Sprout size={58} /></div>
              </div>
            </section>
          </>
        )}

        {/* COMPANIES TAB */}
        {active === 'Companies' && (
          <div className="page-container">
            <div className="page-header">
              <div>
                <p className="eyebrow"><span /> NETWORK DIRECTORY</p>
                <h1>Industrial Partners & Recyclers</h1>
              </div>
              <div className="page-actions">
                <button className="btn-primary" onClick={() => setModalType('company')}>
                  <Plus size={16} /> Add Company
                </button>
              </div>
            </div>

            <div className="card-grid">
              {companies
                .filter(c => !query || c.name.toLowerCase().includes(query.toLowerCase()) || c.industry.toLowerCase().includes(query.toLowerCase()))
                .map(comp => (
                  <div key={comp.id} className="entity-card">
                    <div className="entity-card-header">
                      <div>
                        <h3>{comp.name}</h3>
                        <span style={{ fontSize: '11px', color: '#68e798' }}>{comp.type}</span>
                      </div>
                      <div className="action-group">
                        {comp.verified && <span className="badge-verified">✓ Verified</span>}
                        <button className="btn-delete" title="Delete Partner" onClick={(e) => handleDeleteCompany(comp.id, e)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <div className="entity-meta">
                      <span><strong>Industry:</strong> {comp.industry}</span>
                      <span><strong>Location:</strong> {comp.address || 'Industrial Zone'}</span>
                      <span><strong>Contact:</strong> {comp.phone || 'Available on request'}</span>
                      {comp.email && <span><strong>Email:</strong> {comp.email}</span>}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* INVENTORY TAB */}
        {active === 'Inventory' && (
          <div className="page-container">
            <div className="page-header">
              <div>
                <p className="eyebrow"><span /> RAW MATERIALS</p>
                <h1>Industrial Waste Inventory</h1>
              </div>
              <div className="page-actions">
                <button className="btn-primary" onClick={() => setModalType('inventory')}>
                  <Plus size={16} /> Add Material
                </button>
              </div>
            </div>

            <div className="filter-pills">
              {['All', 'Textile', 'Plastic', 'Metal', 'Chemical'].map(cat => (
                <button
                  key={cat}
                  className={`filter-pill ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="card-grid">
              {inventory
                .filter(item => selectedCategory === 'All' || item.category === selectedCategory)
                .filter(item => !query || item.title.toLowerCase().includes(query.toLowerCase()) || item.category.toLowerCase().includes(query.toLowerCase()))
                .map(item => (
                  <div key={item.id} className="entity-card">
                    <div className="entity-card-header">
                      <h3>{item.title}</h3>
                      <div className="action-group">
                        <span className="status delivered">{item.status}</span>
                        <button className="btn-delete" title="Delete Material" onClick={(e) => handleDeleteInventory(item.id, e)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <p style={{ fontSize: '12px', color: '#a7bcba', margin: '4px 0', minHeight: '32px' }}>
                      {item.description || 'Verified industrial scrap material ready for repurposing.'}
                    </p>
                    <div className="entity-meta">
                      <span><strong>Category:</strong> {item.category}</span>
                      <span><strong>Available Stock:</strong> {item.quantity} {item.unit}</span>
                      <div className="entity-price">₹{item.pricePerUnit} / {item.unit}</div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {active === 'Orders' && (
          <div className="page-container">
            <div className="page-header">
              <div>
                <p className="eyebrow"><span /> TRANSACTIONS</p>
                <h1>Waste Exchange Orders</h1>
              </div>
              <div className="page-actions">
                <button className="btn-primary" onClick={() => setModalType('order')}>
                  <Plus size={16} /> Create Order
                </button>
              </div>
            </div>

            <div className="filter-pills">
              {['All', 'Delivered', 'In Transit', 'Pending'].map(st => (
                <button
                  key={st}
                  className={`filter-pill ${selectedOrderStatus === st ? 'active' : ''}`}
                  onClick={() => setSelectedOrderStatus(st)}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="panel orders-panel">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Material Name</th>
                      <th>Quantity</th>
                      <th>Total Value</th>
                      <th>Status (Click to toggle)</th>
                      <th>Delivery Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders
                      .filter(o => selectedOrderStatus === 'All' || o.status.toLowerCase() === selectedOrderStatus.toLowerCase())
                      .filter(o => !query || o.orderNumber.toLowerCase().includes(query.toLowerCase()) || o.materialName.toLowerCase().includes(query.toLowerCase()))
                      .map(o => (
                        <tr key={o.id}>
                          <td><strong>{o.orderNumber}</strong></td>
                          <td>{o.materialName}</td>
                          <td>{o.quantity} {o.unit}</td>
                          <td>₹{o.totalPrice ? o.totalPrice.toLocaleString() : 'N/A'}</td>
                          <td>
                            <select
                              value={o.status}
                              onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                              className="form-select"
                              style={{ padding: '3px 8px', fontSize: '11px', height: 'auto' }}
                            >
                              <option value="Pending">Pending</option>
                              <option value="In Transit">In Transit</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td>{o.deliveryDate || 'Scheduled'}</td>
                          <td>
                            <button className="btn-delete" title="Delete Order" onClick={(e) => handleDeleteOrder(o.id, e)}>
                              <Trash2 size={13} /> Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {active === 'Analytics' && (
          <div className="page-container">
            <div className="page-header">
              <div>
                <p className="eyebrow"><span /> METRICS & IMPACT</p>
                <h1>Circular Economy Analytics</h1>
              </div>
            </div>

            <section className="kpi-grid">
              <Kpi icon={<Recycle />} value={kpi.totalWasteManaged} label="Total Waste Diverted" change="+14%" />
              <Kpi icon={<Leaf />} value={kpi.materialReused} label="Materials Re-integrated" change="+20%" />
              <Kpi icon={<span className="co2">CO₂</span>} value={kpi.co2Impact} label="Net Carbon Abated" change="+16%" />
              <Kpi icon={<Handshake />} value={`${kpi.reuseRate}`} label="Avg Circularity Ratio" change="+8%" />
            </section>

            <section className="analytics-grid">
              <div className="panel performance">
                <div className="panel-heading"><h2><Activity /> Monthly Resource Flow (MT)</h2></div>
                <div className="performance-body">
                  <div className="reuse-ring">
                    <div><b>{kpi.reuseRate}</b><span>Target: 80%</span></div>
                  </div>
                  <div className="line-chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trend} margin={{ top: 12, right: 8, left: -22, bottom: 0 }}>
                        <CartesianGrid stroke="#244449" strokeDasharray="3 4" />
                        <XAxis dataKey="month" tick={{ fill: '#c6d4d5', fontSize: 12 }} />
                        <YAxis tick={{ fill: '#aababb', fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: '#082326', border: '1px solid #28604c', color: '#fff' }} />
                        <Area type="monotone" dataKey="waste" stroke="#d9e4e4" fill="#d8e5e6" fillOpacity={0.15} />
                        <Area type="monotone" dataKey="reused" stroke="#37e47f" fill="#20d879" fillOpacity={0.25} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="panel breakdown">
                <div className="panel-heading"><h2><Factory /> Waste Categorization</h2></div>
                <div className="breakdown-body">
                  <div className="donut">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pie} dataKey="value" innerRadius="62%" outerRadius="88%">
                          {pie.map(p => <Cell key={p.name} fill={p.color} />)}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <strong>100%</strong>
                  </div>
                  <div className="pie-legend">
                    {pie.map(p => (
                      <div key={p.name}>
                        <i style={{ background: p.color }} />
                        <span>{p.name}</span>
                        <b>{p.value}%</b>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* PLACEHOLDER FOR OTHER SECTIONS */}
        {!['Overview', 'Companies', 'Inventory', 'Orders', 'Analytics'].includes(active) && (
          <section className="placeholder-page">
            <div className="placeholder-icon"><Package size={34} /></div>
            <p className="eyebrow">WORKSPACE</p>
            <h1>{pageTitle}</h1>
            <p>This module connects to the verified circular exchange network.</p>
            <button onClick={() => setActive('Overview')}>Back to Overview</button>
          </section>
        )}

        <footer className="footer">
          © 2026 Factory Waste Management <span>Built for a circular industrial future</span>
        </footer>
      </main>

      {/* MODAL: ADD COMPANY */}
      {modalType === 'company' && (
        <div className="modal-backdrop" onClick={() => setModalType(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2><Building2 size={20} /> Add Industrial Partner</h2>
              <button className="modal-close" onClick={() => setModalType(null)}><X size={18} /></button>
            </div>
            <form onSubmit={handleAddCompany}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Company Name *</label>
                  <input
                    required
                    className="form-input"
                    value={compForm.name}
                    onChange={e => setCompForm({ ...compForm, name: e.target.value })}
                    placeholder="e.g. GreenCycle Polymers Ltd"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Partner Type</label>
                    <select
                      className="form-select"
                      value={compForm.type}
                      onChange={e => setCompForm({ ...compForm, type: e.target.value })}
                    >
                      <option value="GENERATOR">Waste Generator</option>
                      <option value="RECYCLER">Recycler / Processor</option>
                      <option value="BOTH">Both (Generator & Recycler)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Industry</label>
                    <select
                      className="form-select"
                      value={compForm.industry}
                      onChange={e => setCompForm({ ...compForm, industry: e.target.value })}
                    >
                      <option value="Textile">Textile</option>
                      <option value="Plastic">Plastic</option>
                      <option value="Metal">Metal</option>
                      <option value="Chemical">Chemical</option>
                      <option value="Electronics">Electronics</option>
                      <option value="General">General Manufacturing</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Facility Location / Address</label>
                  <input
                    className="form-input"
                    value={compForm.address}
                    onChange={e => setCompForm({ ...compForm, address: e.target.value })}
                    placeholder="e.g. Sector 18, Industrial Area, Gujarat"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Phone Contact</label>
                    <input
                      className="form-input"
                      value={compForm.phone}
                      onChange={e => setCompForm({ ...compForm, phone: e.target.value })}
                      placeholder="+91 98765 00000"
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      className="form-input"
                      value={compForm.email}
                      onChange={e => setCompForm({ ...compForm, email: e.target.value })}
                      placeholder="contact@company.com"
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setModalType(null)}>Cancel</button>
                <button type="submit" className="btn-primary"><Plus size={16} /> Save Partner</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD INVENTORY */}
      {modalType === 'inventory' && (
        <div className="modal-backdrop" onClick={() => setModalType(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2><Package size={20} /> Add Waste Material Listing</h2>
              <button className="modal-close" onClick={() => setModalType(null)}><X size={18} /></button>
            </div>
            <form onSubmit={handleAddInventory}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Material Title *</label>
                  <input
                    required
                    className="form-input"
                    value={invForm.title}
                    onChange={e => setInvForm({ ...invForm, title: e.target.value })}
                    placeholder="e.g. Denim Fabric Scraps"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Category</label>
                    <select
                      className="form-select"
                      value={invForm.category}
                      onChange={e => setInvForm({ ...invForm, category: e.target.value })}
                    >
                      <option value="Textile">Textile</option>
                      <option value="Plastic">Plastic</option>
                      <option value="Metal">Metal</option>
                      <option value="Chemical">Chemical</option>
                      <option value="Paper">Paper</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Quantity *</label>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input
                        required
                        type="number"
                        className="form-input"
                        style={{ flex: 1 }}
                        value={invForm.quantity}
                        onChange={e => setInvForm({ ...invForm, quantity: e.target.value })}
                        placeholder="e.g. 500"
                      />
                      <select
                        className="form-select"
                        value={invForm.unit}
                        onChange={e => setInvForm({ ...invForm, unit: e.target.value })}
                      >
                        <option value="kg">kg</option>
                        <option value="MT">MT</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="form-group">
                  <label>Price Per Unit (₹)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={invForm.pricePerUnit}
                    onChange={e => setInvForm({ ...invForm, pricePerUnit: e.target.value })}
                    placeholder="e.g. 45"
                  />
                </div>
                <div className="form-group">
                  <label>Description / Purity Details</label>
                  <input
                    className="form-input"
                    value={invForm.description}
                    onChange={e => setInvForm({ ...invForm, description: e.target.value })}
                    placeholder="Clean, sorted, uncontaminated cutting room offcuts"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setModalType(null)}>Cancel</button>
                <button type="submit" className="btn-primary"><Plus size={16} /> Add Material</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREATE ORDER */}
      {modalType === 'order' && (
        <div className="modal-backdrop" onClick={() => setModalType(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2><ClipboardList size={20} /> Create Waste Exchange Order</h2>
              <button className="modal-close" onClick={() => setModalType(null)}><X size={18} /></button>
            </div>
            <form onSubmit={handleAddOrder}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Material Name *</label>
                  <input
                    required
                    className="form-input"
                    value={orderForm.materialName}
                    onChange={e => setOrderForm({ ...orderForm, materialName: e.target.value })}
                    placeholder="e.g. Cotton Cutting Scraps"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Order Quantity *</label>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input
                        required
                        type="number"
                        className="form-input"
                        style={{ flex: 1 }}
                        value={orderForm.quantity}
                        onChange={e => setOrderForm({ ...orderForm, quantity: e.target.value })}
                        placeholder="e.g. 350"
                      />
                      <select
                        className="form-select"
                        value={orderForm.unit}
                        onChange={e => setOrderForm({ ...orderForm, unit: e.target.value })}
                      >
                        <option value="kg">kg</option>
                        <option value="MT">MT</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Total Value (₹)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={orderForm.totalPrice}
                      onChange={e => setOrderForm({ ...orderForm, totalPrice: e.target.value })}
                      placeholder="e.g. 15000"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Order Status</label>
                    <select
                      className="form-select"
                      value={orderForm.status}
                      onChange={e => setOrderForm({ ...orderForm, status: e.target.value })}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Transit">In Transit</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Target Delivery Date</label>
                    <input
                      className="form-input"
                      value={orderForm.deliveryDate}
                      onChange={e => setOrderForm({ ...orderForm, deliveryDate: e.target.value })}
                      placeholder="e.g. May 5, 2026"
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setModalType(null)}>Cancel</button>
                <button type="submit" className="btn-primary"><Plus size={16} /> Place Order</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Kpi({ icon, value, label, change }: { icon: React.ReactNode; value: string; label: string; change: string }) {
  return (
    <div className="kpi-card">
      <div className="kpi-icon">{icon}</div>
      <div className="kpi-main">
        <strong>{value}</strong>
        <span>{label}</span>
        <small>{change} <i>vs previous period</i></small>
      </div>
      <div className="sparkline">
        <svg viewBox="0 0 130 40" preserveAspectRatio="none">
          <path d="M0 34 C18 35 18 23 34 27 S55 14 68 20 S90 25 103 10 S119 14 130 1" fill="none" stroke="#13d979" strokeWidth="2" />
        </svg>
      </div>
    </div>
  );
}

export default App;
