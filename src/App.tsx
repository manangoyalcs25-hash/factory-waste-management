import { useState, useEffect } from 'react';
import {
  Activity, Bell, Building2, ChartNoAxesColumn, ChevronDown, ClipboardList,
  Factory, FileText, Handshake, Home, Leaf, Menu, Package, Recycle, Search,
  Settings, ShoppingCart, Truck, X, ArrowUpRight, Sprout, Globe2, Plus, Trash2,
  CheckCircle, User, ShieldCheck, Check, Clock, AlertTriangle, ArrowRight, RefreshCw
} from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from 'recharts';
import { api } from './api';
import { firestoreService } from './firestoreService';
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
  { label: 'Notifications', icon: Bell },
  { label: 'Settings', icon: Settings }
];

// LocalStorage helpers for rock-solid persistence
function getStorage<T>(key: string, fallback: T): T {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
}
function setStorage(key: string, val: any) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

const defaultTrend: TrendItem[] = [
  { month: 'Jan', waste: 1600, reused: 1050 },
  { month: 'Feb', waste: 2000, reused: 1450 },
  { month: 'Mar', waste: 2300, reused: 1750 },
  { month: 'Apr', waste: 2100, reused: 1600 },
  { month: 'May', waste: 2450, reused: 2050 },
  { month: 'Jun', waste: 2800, reused: 2350 }
];

const defaultCompanies: CompanyItem[] = [
  { id: 'c1', name: 'EcoTextiles Manufacturing', type: 'GENERATOR', industry: 'Textile', address: 'Industrial Sector 4, Gujarat', phone: '+91 98765 43210', email: 'contact@ecotextiles.com', verified: true },
  { id: 'c2', name: 'PolyMelt Circular Plastics', type: 'RECYCLER', industry: 'Plastic', address: 'Plot 12, EcoPark, Maharashtra', phone: '+91 98765 43211', email: 'hello@polymelt.com', verified: true },
  { id: 'c3', name: 'Apex Synthetic Mills', type: 'BOTH', industry: 'Textile', address: 'Green Zone, Tamil Nadu', phone: '+91 98765 43212', email: 'info@apexmills.com', verified: true }
];

const defaultInventory: InventoryItem[] = [
  { id: 'i1', title: 'Cotton Fabric Scraps', category: 'Textile', quantity: 1250, unit: 'kg', pricePerUnit: 45, status: 'AVAILABLE', description: '100% white cotton offcuts from spinning mill.' },
  { id: 'i2', title: 'Polyester Yarn Waste', category: 'Textile', quantity: 850, unit: 'kg', pricePerUnit: 60, status: 'AVAILABLE', description: 'Clean post-industrial synthetic filament waste.' },
  { id: 'i3', title: 'Mixed Textile Waste', category: 'Textile', quantity: 2100, unit: 'kg', pricePerUnit: 25, status: 'AVAILABLE', description: 'Blended poly-cotton cuttings suitable for recycling.' },
  { id: 'i4', title: 'HDPE Injection Mold Scrap', category: 'Plastic', quantity: 1400, unit: 'kg', pricePerUnit: 75, status: 'AVAILABLE', description: 'High-density polyethylene clean regrind.' }
];

const defaultOrders: OrderItem[] = [
  { id: 'o1', orderNumber: 'ORD-1024', materialName: 'Cotton Fabric Scraps', quantity: 500, unit: 'kg', status: 'Delivered', deliveryDate: 'Apr 28, 2026', totalPrice: 22500 },
  { id: 'o2', orderNumber: 'ORD-1025', materialName: 'Polyester Yarn Waste', quantity: 300, unit: 'kg', status: 'In Transit', deliveryDate: 'Apr 29, 2026', totalPrice: 18000 },
  { id: 'o3', orderNumber: 'ORD-1026', materialName: 'Mixed Textile Waste', quantity: 200, unit: 'kg', status: 'Pending', deliveryDate: 'Apr 30, 2026', totalPrice: 5000 }
];

export interface Quotation {
  id: string;
  quoteNumber: string;
  partnerName: string;
  materialName: string;
  quantity: number;
  unit: string;
  targetPrice: number;
  status: 'Pending Review' | 'Accepted' | 'Declined';
  date: string;
}

const defaultQuotations: Quotation[] = [
  { id: 'q1', quoteNumber: 'RFQ-802', partnerName: 'PolyMelt Circular Plastics', materialName: 'HDPE Injection Mold Scrap', quantity: 800, unit: 'kg', targetPrice: 56000, status: 'Pending Review', date: 'May 02, 2026' },
  { id: 'q2', quoteNumber: 'RFQ-801', partnerName: 'Apex Synthetic Mills', materialName: 'Polyester Yarn Waste', quantity: 500, unit: 'kg', targetPrice: 28000, status: 'Accepted', date: 'May 01, 2026' },
  { id: 'q3', quoteNumber: 'RFQ-800', partnerName: 'BioPoly Innovations', materialName: 'Organic Flax Strips', quantity: 450, unit: 'kg', targetPrice: 18500, status: 'Declined', date: 'Apr 27, 2026' }
];

export interface LogisticsShipment {
  id: string;
  consignmentId: string;
  origin: string;
  destination: string;
  carrier: string;
  vehicleNo: string;
  material: string;
  quantity: string;
  status: 'In Transit' | 'Scheduled' | 'Delivered';
  eta: string;
}

const defaultShipments: LogisticsShipment[] = [
  { id: 'l1', consignmentId: 'CON-5501', origin: 'EcoTextiles (Gujarat)', destination: 'PolyMelt (Maharashtra)', carrier: 'GreenHaul Logistics', vehicleNo: 'GJ-01-AX-4421', material: 'Cotton Fabric Scraps', quantity: '500 kg', status: 'Delivered', eta: 'Completed' },
  { id: 'l2', consignmentId: 'CON-5502', origin: 'Apex Synthetic (Tamil Nadu)', destination: 'EcoCycle Plant #2', carrier: 'BlueDart Freight', vehicleNo: 'TN-09-BK-9182', material: 'Polyester Yarn Waste', quantity: '300 kg', status: 'In Transit', eta: 'Tomorrow, 2:00 PM' },
  { id: 'l3', consignmentId: 'CON-5503', origin: 'IndoPlastic Warehouse', destination: 'Apex Synthetic Mills', carrier: 'GreenHaul Logistics', vehicleNo: 'MH-14-CZ-7731', material: 'Mixed Textile Waste', quantity: '200 kg', status: 'Scheduled', eta: 'May 05, 2026' }
];

export interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  read: boolean;
  type: 'order' | 'quote' | 'alert';
}

const defaultNotifications: NotificationItem[] = [
  { id: 'n1', title: 'New Order Received', desc: 'Order ORD-1026 for Mixed Textile Waste has been placed by PolyMelt.', time: '10m ago', read: false, type: 'order' },
  { id: 'n2', title: 'Quotation Accepted', desc: 'RFQ-801 with Apex Synthetic Mills has been approved and moved to transit.', time: '1h ago', read: false, type: 'quote' },
  { id: 'n3', title: 'Circularity Milestone', desc: 'Your facility reached 1,820 MT in diverted waste this quarter!', time: '1d ago', read: false, type: 'alert' }
];

export interface RecyclingBatch {
  id: string;
  batchNumber: string;
  inputMaterial: string;
  outputProduct: string;
  inputWeight: number;
  outputWeight: number;
  efficiency: number;
  cert: string;
}

const defaultRecyclingBatches: RecyclingBatch[] = [
  { id: 'r1', batchNumber: 'BAT-2041', inputMaterial: 'Cotton Fabric Scraps', outputProduct: 'Recycled Shoddy Yarn (Grade A)', inputWeight: 1000, outputWeight: 920, efficiency: 92, cert: 'GRS Certified' },
  { id: 'r2', batchNumber: 'BAT-2042', inputMaterial: 'Polyester Filament Waste', outputProduct: 'rPET Resin Pellets', inputWeight: 600, outputWeight: 550, efficiency: 91.6, cert: 'ISO 14001' },
  { id: 'r3', batchNumber: 'BAT-2043', inputMaterial: 'Mixed Poly-Cotton Slub', outputProduct: 'Thermal Acoustic Insulation Felt', inputWeight: 1500, outputWeight: 1410, efficiency: 94, cert: 'Circular Standard' }
];

function App() {
  const [active, setActive] = useState('Overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [backendOnline, setBackendOnline] = useState(false);

  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('fwm_auth') === 'true';
  });
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPass, setAuthPass] = useState('');
  const [authName, setAuthName] = useState('');
  const [authRole, setAuthRole] = useState('FACTORY_OWNER');
  const [authCompany, setAuthCompany] = useState('');
  const [authError, setAuthError] = useState('');

  // User Profile
  const [userProfile, setUserProfile] = useState(() => getStorage('fwm_user', {
    name: 'Admin',
    email: 'admin@factorywaste.com',
    role: 'ADMIN',
    orgName: 'Circular Industry Network',
    industry: 'Industrial Waste Processing',
    facilityCode: 'FAC-IN-902'
  }));

  // Persistent States
  const [companies, setCompanies] = useState<CompanyItem[]>(() => getStorage('fwm_companies', defaultCompanies));
  const [inventory, setInventory] = useState<InventoryItem[]>(() => getStorage('fwm_inventory', defaultInventory));
  const [orders, setOrders] = useState<OrderItem[]>(() => getStorage('fwm_orders', defaultOrders));
  const [quotations, setQuotations] = useState<Quotation[]>(() => getStorage('fwm_quotations', defaultQuotations));
  const [shipments, setShipments] = useState<LogisticsShipment[]>(() => getStorage('fwm_shipments', defaultShipments));
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => getStorage('fwm_notifications', defaultNotifications));
  const [recyclingBatches, setRecyclingBatches] = useState<RecyclingBatch[]>(() => getStorage('fwm_recycling', defaultRecyclingBatches));

  // Dropdown states
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedOrderStatus, setSelectedOrderStatus] = useState<string>('All');

  // Modals
  const [modalType, setModalType] = useState<'company' | 'inventory' | 'order' | 'quote' | 'shipment' | null>(null);

  // Form states
  const [compForm, setCompForm] = useState({ name: '', type: 'GENERATOR', industry: 'Textile', address: '', phone: '', email: '', verified: true });
  const [invForm, setInvForm] = useState({ title: '', category: 'Textile', quantity: '', unit: 'kg', pricePerUnit: '', description: '' });
  const [orderForm, setOrderForm] = useState({ materialName: '', quantity: '', unit: 'kg', totalPrice: '', status: 'Pending', deliveryDate: '' });
  const [quoteForm, setQuoteForm] = useState({ partnerName: '', materialName: '', quantity: '', unit: 'kg', targetPrice: '' });
  const [shipForm, setShipForm] = useState({ origin: '', destination: '', carrier: 'GreenHaul Logistics', vehicleNo: '', material: '', quantity: '' });

  // Synced KPI & Trend
  const [trend, setTrend] = useState<TrendItem[]>(defaultTrend);
  const [pie, setPie] = useState<IndustryBreakdownItem[]>([
    { name: 'Textile', value: 45, color: '#00c878' },
    { name: 'Plastic', value: 30, color: '#69e89a' },
    { name: 'Other', value: 25, color: '#c7d4d5' }
  ]);

  // Save to localStorage when state changes
  useEffect(() => { setStorage('fwm_companies', companies); }, [companies]);
  useEffect(() => { setStorage('fwm_inventory', inventory); }, [inventory]);
  useEffect(() => { setStorage('fwm_orders', orders); }, [orders]);
  useEffect(() => { setStorage('fwm_quotations', quotations); }, [quotations]);
  useEffect(() => { setStorage('fwm_shipments', shipments); }, [shipments]);
  useEffect(() => { setStorage('fwm_notifications', notifications); }, [notifications]);
  useEffect(() => { setStorage('fwm_user', userProfile); }, [userProfile]);

  // Load from Firestore & live backend
  useEffect(() => {
    async function loadData() {
      // 1. Load from Cloud Firestore
      try {
        const fsComps = await firestoreService.getCompanies();
        if (fsComps.length > 0) {
          setCompanies(fsComps);
        } else {
          // Initial seed to Firestore
          defaultCompanies.forEach(c => firestoreService.setCompany(c));
        }

        const fsInv = await firestoreService.getInventory();
        if (fsInv.length > 0) {
          setInventory(fsInv);
        } else {
          defaultInventory.forEach(i => firestoreService.setInventory(i));
        }

        const fsOrders = await firestoreService.getOrders();
        if (fsOrders.length > 0) {
          setOrders(fsOrders);
        } else {
          defaultOrders.forEach(o => firestoreService.setOrder(o));
        }

        const fsQuotes = await firestoreService.getQuotations();
        if (fsQuotes.length > 0) setQuotations(fsQuotes);

        const fsShips = await firestoreService.getShipments();
        if (fsShips.length > 0) setShipments(fsShips);

        setBackendOnline(true);
      } catch (err) {
        console.warn('Firestore initial sync:', err);
      }

      // 2. Load metrics from API if available
      try {
        const metricsData = await api.getMetrics();
        if (metricsData?.trend?.length) setTrend(metricsData.trend);
        if (metricsData?.industryBreakdown?.length) setPie(metricsData.industryBreakdown);
        setBackendOnline(true);
      } catch (e) {}
    }
    loadData();
  }, []);

  // Notifications Helpers
  const unreadCount = notifications.filter(n => !n.read).length;
  const markAllNotifsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };
  const clearAllNotifs = () => {
    setNotifications([]);
  };

  // Handlers for Company CRUD
  const handleAddCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compForm.name.trim()) return;
    const newComp: CompanyItem = {
      id: 'c_' + Date.now(),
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

    // Sync Firestore & REST
    firestoreService.setCompany(newComp);
    try {
      if (backendOnline) await api.addCompany(newComp);
    } catch (err) {}
  };

  const handleDeleteCompany = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this company partner?')) return;
    setCompanies(prev => prev.filter(c => c.id !== id));
    firestoreService.deleteCompany(id);
    try {
      if (backendOnline) await api.deleteCompany(id);
    } catch (err) {}
  };

  // Handlers for Inventory CRUD
  const handleAddInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invForm.title.trim() || !invForm.quantity) return;
    const newItem: InventoryItem = {
      id: 'inv_' + Date.now(),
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

    // Sync Firestore & REST
    firestoreService.setInventory(newItem);
    try {
      if (backendOnline) await api.addInventory(newItem);
    } catch (err) {}
  };

  const handleDeleteInventory = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to remove this waste material listing?')) return;
    setInventory(prev => prev.filter(i => i.id !== id));
    firestoreService.deleteInventory(id);
    try {
      if (backendOnline) await api.deleteInventory(id);
    } catch (err) {}
  };

  // Handlers for Order CRUD
  const handleAddOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderForm.materialName.trim() || !orderForm.quantity) return;
    const newOrd: OrderItem = {
      id: 'ord_' + Date.now(),
      orderNumber: `ORD-${1020 + orders.length + 1}`,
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

    // Notify
    setNotifications(prev => [{
      id: 'n_' + Date.now(),
      title: `Order ${newOrd.orderNumber} Created`,
      desc: `New purchase order for ${newOrd.quantity} ${newOrd.unit} of ${newOrd.materialName} registered.`,
      time: 'Just now',
      read: false,
      type: 'order'
    }, ...prev]);

    // Sync Firestore & REST
    firestoreService.setOrder(newOrd);
    try {
      if (backendOnline) await api.createOrder({
        materialName: newOrd.materialName,
        quantity: newOrd.quantity,
        unit: newOrd.unit,
        totalPrice: newOrd.totalPrice,
        deliveryDate: newOrd.deliveryDate || undefined
      });
    } catch (err) {}
  };

  const handleDeleteOrder = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this order?')) return;
    setOrders(prev => prev.filter(o => o.id !== id));
    firestoreService.deleteOrder(id);
    try {
      if (backendOnline) await api.deleteOrder(id);
    } catch (err) {}
  };

  const handleUpdateOrderStatus = async (id: string, newStatus: string) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
    firestoreService.updateOrderStatus(id, newStatus);
    try {
      if (backendOnline) await api.updateOrderStatus(id, newStatus);
    } catch (err) {}
  };

  // Handlers for Quotation RFQs
  const handleAddQuotation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteForm.materialName.trim() || !quoteForm.quantity) return;
    const newQ: Quotation = {
      id: 'q_' + Date.now(),
      quoteNumber: `RFQ-${800 + quotations.length + 1}`,
      partnerName: quoteForm.partnerName || 'Prospective Partner',
      materialName: quoteForm.materialName,
      quantity: Number(quoteForm.quantity),
      unit: quoteForm.unit,
      targetPrice: Number(quoteForm.targetPrice) || 0,
      status: 'Pending Review',
      date: 'May 04, 2026'
    };
    setQuotations(prev => [newQ, ...prev]);
    setModalType(null);
    setQuoteForm({ partnerName: '', materialName: '', quantity: '', unit: 'kg', targetPrice: '' });
  };

  const handleQuotationDecision = (id: string, status: 'Accepted' | 'Declined') => {
    setQuotations(prev => prev.map(q => q.id === id ? { ...q, status } : q));
  };

  // Handlers for Logistics Pickup
  const handleAddShipment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipForm.material.trim() || !shipForm.origin) return;
    const newShip: LogisticsShipment = {
      id: 'shp_' + Date.now(),
      consignmentId: `CON-${5500 + shipments.length + 1}`,
      origin: shipForm.origin,
      destination: shipForm.destination || 'Central Sorting Hub',
      carrier: shipForm.carrier,
      vehicleNo: shipForm.vehicleNo || 'MH-04-TR-1022',
      material: shipForm.material,
      quantity: shipForm.quantity || '400 kg',
      status: 'Scheduled',
      eta: 'Next Day, 11:00 AM'
    };
    setShipments(prev => [newShip, ...prev]);
    setModalType(null);
    setShipForm({ origin: '', destination: '', carrier: 'GreenHaul Logistics', vehicleNo: '', material: '', quantity: '' });
  };

  // Authentication handlers
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (backendOnline) {
        const res = await api.login(authEmail, authPass);
        if (res?.token) localStorage.setItem('token', res.token);
        if (res?.user?.name) {
          setUserProfile(prev => ({ ...prev, name: res.user.name, email: res.user.email, role: res.user.role }));
        }
      } else {
        setUserProfile(prev => ({ ...prev, email: authEmail, name: authEmail.split('@')[0] || 'User' }));
      }
    } catch (err: any) {
      console.warn('Login note:', err);
      setUserProfile(prev => ({ ...prev, email: authEmail, name: authEmail.split('@')[0] || 'User' }));
    }
    localStorage.setItem('fwm_auth', 'true');
    setIsAuthenticated(true);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (backendOnline) {
        const res = await api.register({
          name: authName,
          email: authEmail,
          password: authPass,
          role: authRole,
          companyName: authCompany,
          industry: 'Industrial Manufacturing'
        });
        if (res?.token) localStorage.setItem('token', res.token);
      }
      setUserProfile(prev => ({
        ...prev,
        name: authName,
        email: authEmail,
        role: authRole,
        orgName: authCompany || prev.orgName
      }));
    } catch (err: any) {
      setUserProfile(prev => ({
        ...prev,
        name: authName,
        email: authEmail,
        role: authRole,
        orgName: authCompany || prev.orgName
      }));
    }
    localStorage.setItem('fwm_auth', 'true');
    setIsAuthenticated(true);
  };

  const handleQuickDemo = (role: 'ADMIN' | 'FACTORY_OWNER' | 'RECYCLER') => {
    const accounts = {
      ADMIN: { name: 'System Admin', email: 'admin@factorywaste.com', orgName: 'Circular Industry HQ' },
      FACTORY_OWNER: { name: 'Rajesh Sharma', email: 'rajesh@ecotextiles.com', orgName: 'EcoTextiles Manufacturing' },
      RECYCLER: { name: 'Anita Verma', email: 'anita@polymelt.com', orgName: 'PolyMelt Circular Plastics' }
    };
    const acc = accounts[role];
    setUserProfile(prev => ({ ...prev, ...acc, role }));
    localStorage.setItem('fwm_auth', 'true');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('fwm_auth');
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setShowProfileDropdown(false);
  };

  // Dynamic calculations
  const totalWasteManagedVal = 2450 + (orders.length * 150);
  const totalReusedVal = 1820 + (orders.filter(o => o.status === 'Delivered').length * 200);
  const reuseRateVal = Math.round((totalReusedVal / totalWasteManagedVal) * 100);
  const co2ImpactVal = Math.round(totalReusedVal * 0.34);

  // If not logged in, render the Login / Signup screen
  if (!isAuthenticated) {
    return (
      <div className="auth-wrapper">
        <div className="auth-card">
          <div className="auth-brand">
            <div className="auth-logo"><Recycle size={32} /></div>
            <h1>Factory Waste Management</h1>
            <p>Industrial Circular Economy & Material Exchange Platform</p>
          </div>

          <div className="auth-tabs">
            <button
              className={`auth-tab ${authTab === 'login' ? 'active' : ''}`}
              onClick={() => { setAuthTab('login'); setAuthError(''); }}
            >
              Sign In
            </button>
            <button
              className={`auth-tab ${authTab === 'register' ? 'active' : ''}`}
              onClick={() => { setAuthTab('register'); setAuthError(''); }}
            >
              Create Account
            </button>
          </div>

          {authError && (
            <div style={{ background: '#3b1d1d', border: '1px solid #a83232', color: '#ff9e9e', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', marginBottom: '14px' }}>
              {authError}
            </div>
          )}

          {authTab === 'login' ? (
            <form onSubmit={handleLogin} className="auth-form">
              <div className="form-group">
                <label>Corporate Email</label>
                <input
                  required
                  type="email"
                  className="form-input"
                  value={authEmail}
                  onChange={e => setAuthEmail(e.target.value)}
                  placeholder="name@company.com"
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  required
                  type="password"
                  className="form-input"
                  value={authPass}
                  onChange={e => setAuthPass(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <button type="submit" className="btn-primary" style={{ justifyContent: 'center', padding: '11px', marginTop: '6px' }}>
                Sign In to Platform
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="auth-form">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  required
                  className="form-input"
                  value={authName}
                  onChange={e => setAuthName(e.target.value)}
                  placeholder="e.g. Rajesh Sharma"
                />
              </div>

              <div className="form-group">
                <label>Company / Factory Name</label>
                <input
                  required
                  className="form-input"
                  value={authCompany}
                  onChange={e => setAuthCompany(e.target.value)}
                  placeholder="e.g. EcoTextiles Ltd"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Business Role</label>
                  <select
                    className="form-select"
                    value={authRole}
                    onChange={e => setAuthRole(e.target.value)}
                  >
                    <option value="FACTORY_OWNER">Waste Generator</option>
                    <option value="RECYCLER">Recycler / Buyer</option>
                    <option value="ADMIN">System Admin</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Corporate Email</label>
                  <input
                    required
                    type="email"
                    className="form-input"
                    value={authEmail}
                    onChange={e => setAuthEmail(e.target.value)}
                    placeholder="name@factory.com"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  required
                  type="password"
                  className="form-input"
                  value={authPass}
                  onChange={e => setAuthPass(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <button type="submit" className="btn-primary" style={{ justifyContent: 'center', padding: '11px', marginTop: '6px' }}>
                Register Account
              </button>
            </form>
          )}

          <div className="demo-accounts">
            <span>Or Quick One-Click Demo Login</span>
            <div className="demo-pills">
              <button className="demo-pill" onClick={() => handleQuickDemo('ADMIN')}>
                🛡️ Admin
              </button>
              <button className="demo-pill" onClick={() => handleQuickDemo('FACTORY_OWNER')}>
                🏭 Factory Owner
              </button>
              <button className="demo-pill" onClick={() => handleQuickDemo('RECYCLER')}>
                ♻️ Recycler
              </button>
              <button className="demo-pill" onClick={() => { localStorage.setItem('fwm_auth', 'true'); setIsAuthenticated(true); }}>
                Guest Access
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell" onClick={() => { setShowNotifDropdown(false); setShowProfileDropdown(false); }}>
      {/* SIDEBAR NAVIGATION */}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} onClick={e => e.stopPropagation()}>
        <div className="brand">
          <div className="brand-mark"><Recycle size={38} /></div>
          <div><b>Factory Waste</b><b>Management</b></div>
          <button className="close-menu" onClick={() => setMobileOpen(false)}><X /></button>
        </div>
        <nav className="nav-list">
          {nav.map(item => {
            const Icon = item.icon;
            const count = item.label === 'Notifications' ? unreadCount : undefined;
            return (
              <button
                key={item.label}
                className={`nav-item ${active === item.label ? 'active' : ''}`}
                onClick={() => { setActive(item.label); setMobileOpen(false); }}
              >
                <Icon size={21} />
                <span>{item.label}</span>
                {count !== undefined && count > 0 ? <i>{count}</i> : null}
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
        {/* TOPBAR */}
        <header className="topbar" onClick={e => e.stopPropagation()}>
          <button className="mobile-menu" onClick={() => setMobileOpen(true)}><Menu /></button>
          <div className="searchbox">
            <Search size={21} />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search materials, partners, orders..."
            />
          </div>

          <div className={`backend-badge ${backendOnline ? '' : 'offline'}`}>
            <i /> {backendOnline ? 'Cloud API Connected' : 'Offline / Local Sync'}
          </div>

          {/* NOTIFICATION BUTTON & DROPDOWN */}
          <div className="profile-btn-wrap">
            <button
              className="icon-button notification"
              onClick={() => { setShowNotifDropdown(!showNotifDropdown); setShowProfileDropdown(false); }}
            >
              <Bell />
              {unreadCount > 0 && <em>{unreadCount}</em>}
            </button>

            {showNotifDropdown && (
              <div className="notification-dropdown">
                <div className="notif-header">
                  <h3><Bell size={16} /> Notifications ({notifications.length})</h3>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn-text" onClick={markAllNotifsRead}>Mark Read</button>
                    <button className="btn-text" style={{ color: '#ff7e7e' }} onClick={clearAllNotifs}>Clear</button>
                  </div>
                </div>
                <div className="notif-list">
                  {notifications.length === 0 ? (
                    <div style={{ padding: '24px', textAlign: 'center', color: '#889f9b', fontSize: '12px' }}>
                      No new notifications
                    </div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className={`notif-item ${n.read ? '' : 'unread'}`}>
                        <div className="notif-title">{n.title}</div>
                        <div className="notif-desc">{n.desc}</div>
                        <div className="notif-time">{n.time}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ADMIN PROFILE BUTTON & DROPDOWN */}
          <div className="profile-btn-wrap">
            <button
              className="profile"
              onClick={() => { setShowProfileDropdown(!showProfileDropdown); setShowNotifDropdown(false); }}
            >
              <div className="avatar">{userProfile.name.charAt(0)}</div>
              <span>{userProfile.name}</span>
              <ChevronDown size={17} />
            </button>

            {showProfileDropdown && (
              <div className="profile-dropdown">
                <div className="profile-card-header">
                  <div className="avatar" style={{ width: '42px', height: '42px', fontSize: '18px' }}>
                    {userProfile.name.charAt(0)}
                  </div>
                  <div className="profile-info">
                    <strong>{userProfile.name}</strong>
                    <span>{userProfile.email}</span>
                  </div>
                </div>

                <div className="profile-role-select">
                  <label>Current Operating Role</label>
                  <select
                    className="form-select"
                    value={userProfile.role}
                    onChange={e => setUserProfile({ ...userProfile, role: e.target.value })}
                  >
                    <option value="ADMIN">System Administrator</option>
                    <option value="FACTORY_OWNER">Factory Owner (Waste Generator)</option>
                    <option value="RECYCLER">Recycler / Material Buyer</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                  <button
                    className="btn-primary"
                    style={{ justifyContent: 'center' }}
                    onClick={() => { setActive('Settings'); setShowProfileDropdown(false); }}
                  >
                    <Settings size={15} /> Open Settings
                  </button>
                  <button
                    className="btn-secondary"
                    style={{ textAlign: 'center', color: '#ff7e7e', borderColor: '#582121' }}
                    onClick={handleLogout}
                  >
                    Sign Out / Switch Account
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* 1. OVERVIEW VIEW */}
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
              <Kpi icon={<Recycle />} value={`${totalWasteManagedVal.toLocaleString()} MT`} label="Total Waste Managed" change="+12%" />
              <Kpi icon={<Leaf />} value={`${totalReusedVal.toLocaleString()} MT`} label="Material Reused" change="+18%" />
              <Kpi icon={<span className="co2">CO₂</span>} value={`${co2ImpactVal.toLocaleString()} MT`} label="Estimated CO₂ Impact" change="+15%" />
              <Kpi icon={<Handshake />} value={String(companies.length)} label="Active Partners" change="+10%" />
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
                      <b>{reuseRateVal}%</b>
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

        {/* 2. COMPANIES VIEW */}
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

        {/* 3. INVENTORY VIEW */}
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

        {/* 4. MARKETPLACE VIEW */}
        {active === 'Marketplace' && (
          <div className="page-container">
            <div className="page-header">
              <div>
                <p className="eyebrow"><span /> B2B EXCHANGE</p>
                <h1>Scrap & Circular Raw Materials Marketplace</h1>
              </div>
              <div className="page-actions">
                <button className="btn-primary" onClick={() => setModalType('inventory')}>
                  <Plus size={16} /> List Scrap for Sale
                </button>
              </div>
            </div>

            <div className="card-grid">
              {inventory.map(item => (
                <div key={item.id} className="entity-card" style={{ borderColor: '#1f654b' }}>
                  <div className="entity-card-header">
                    <div>
                      <h3>{item.title}</h3>
                      <span style={{ fontSize: '11px', color: '#68e798' }}>{item.category} Scrap</span>
                    </div>
                    <span className="badge-verified">Verified Lot</span>
                  </div>
                  <p style={{ fontSize: '12px', color: '#c7dad6', margin: '6px 0' }}>{item.description}</p>
                  <div className="entity-meta">
                    <span><strong>Offered Quantity:</strong> {item.quantity} {item.unit}</span>
                    <span><strong>Listing Price:</strong> ₹{item.pricePerUnit} / {item.unit}</span>
                  </div>
                  <div style={{ marginTop: 'auto', paddingTop: '10px', display: 'flex', gap: '8px' }}>
                    <button
                      className="btn-primary"
                      style={{ flex: 1, justifyContent: 'center' }}
                      onClick={() => {
                        setOrderForm({
                          materialName: item.title,
                          quantity: String(item.quantity),
                          unit: item.unit,
                          totalPrice: String(item.quantity * item.pricePerUnit),
                          status: 'Pending',
                          deliveryDate: 'Scheduled'
                        });
                        setModalType('order');
                      }}
                    >
                      Instant Purchase
                    </button>
                    <button
                      className="btn-secondary"
                      onClick={() => {
                        setQuoteForm({
                          partnerName: 'Marketplace Seller',
                          materialName: item.title,
                          quantity: String(item.quantity),
                          unit: item.unit,
                          targetPrice: String(item.quantity * item.pricePerUnit * 0.9)
                        });
                        setModalType('quote');
                      }}
                    >
                      Make Offer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. QUOTATIONS VIEW */}
        {active === 'Quotations' && (
          <div className="page-container">
            <div className="page-header">
              <div>
                <p className="eyebrow"><span /> NEGOTIATIONS</p>
                <h1>Requests for Quotation (RFQs)</h1>
              </div>
              <div className="page-actions">
                <button className="btn-primary" onClick={() => setModalType('quote')}>
                  <Plus size={16} /> Request Quote (RFQ)
                </button>
              </div>
            </div>

            <div className="panel orders-panel">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>RFQ ID</th>
                      <th>Partner Company</th>
                      <th>Material</th>
                      <th>Quantity</th>
                      <th>Target Offer (₹)</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Decisions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quotations.map(q => (
                      <tr key={q.id}>
                        <td><strong>{q.quoteNumber}</strong></td>
                        <td>{q.partnerName}</td>
                        <td>{q.materialName}</td>
                        <td>{q.quantity} {q.unit}</td>
                        <td>₹{q.targetPrice.toLocaleString()}</td>
                        <td>
                          <span className={`status ${q.status === 'Accepted' ? 'delivered' : q.status === 'Declined' ? 'pending' : 'in-transit'}`}>
                            {q.status}
                          </span>
                        </td>
                        <td>{q.date}</td>
                        <td>
                          {q.status === 'Pending Review' ? (
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button
                                className="btn-primary"
                                style={{ padding: '3px 8px', fontSize: '11px' }}
                                onClick={() => handleQuotationDecision(q.id, 'Accepted')}
                              >
                                Accept
                              </button>
                              <button
                                className="btn-delete"
                                style={{ padding: '3px 8px', fontSize: '11px' }}
                                onClick={() => handleQuotationDecision(q.id, 'Declined')}
                              >
                                Decline
                              </button>
                            </div>
                          ) : (
                            <span style={{ fontSize: '11px', color: '#9bb1ad' }}>Finalized</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 6. ORDERS VIEW */}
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

        {/* 7. LOGISTICS VIEW */}
        {active === 'Logistics' && (
          <div className="page-container">
            <div className="page-header">
              <div>
                <p className="eyebrow"><span /> SUPPLY CHAIN & DISPATCH</p>
                <h1>Waste Hauling & Logistics Tracker</h1>
              </div>
              <div className="page-actions">
                <button className="btn-primary" onClick={() => setModalType('shipment')}>
                  <Truck size={16} /> Schedule Pickup
                </button>
              </div>
            </div>

            <div className="panel orders-panel">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Consignment ID</th>
                      <th>Material & Load</th>
                      <th>Origin (Generator)</th>
                      <th>Destination (Recycler)</th>
                      <th>Carrier & Vehicle No</th>
                      <th>Live Transit Status</th>
                      <th>Estimated ETA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shipments.map(s => (
                      <tr key={s.id}>
                        <td><strong>{s.consignmentId}</strong></td>
                        <td>{s.material} ({s.quantity})</td>
                        <td>{s.origin}</td>
                        <td>{s.destination}</td>
                        <td>{s.carrier} • <code>{s.vehicleNo}</code></td>
                        <td>
                          <span className={`status ${s.status === 'Delivered' ? 'delivered' : s.status === 'In Transit' ? 'in-transit' : 'pending'}`}>
                            {s.status}
                          </span>
                        </td>
                        <td>{s.eta}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 8. RECYCLING VIEW */}
        {active === 'Recycling' && (
          <div className="page-container">
            <div className="page-header">
              <div>
                <p className="eyebrow"><span /> RESOURCE CONVERSION</p>
                <h1>Circularity Processing & Yield Monitor</h1>
              </div>
            </div>

            <div className="card-grid">
              {recyclingBatches.map(b => (
                <div key={b.id} className="entity-card">
                  <div className="entity-card-header">
                    <div>
                      <h3>{b.batchNumber}</h3>
                      <span style={{ fontSize: '11px', color: '#36e783' }}>{b.cert}</span>
                    </div>
                    <span className="badge-verified">{b.efficiency}% Yield</span>
                  </div>
                  <div className="entity-meta">
                    <span><strong>Input Scrap:</strong> {b.inputMaterial} ({b.inputWeight} kg)</span>
                    <span><strong>Output Commodity:</strong> {b.outputProduct} ({b.outputWeight} kg)</span>
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#9fb9b4' }}>
                      <span>Conversion Efficiency</span>
                      <span>{b.efficiency}%</span>
                    </div>
                    <div className="progress-bar-wrap">
                      <div className="progress-bar" style={{ width: `${b.efficiency}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 9. ANALYTICS VIEW */}
        {active === 'Analytics' && (
          <div className="page-container">
            <div className="page-header">
              <div>
                <p className="eyebrow"><span /> METRICS & IMPACT</p>
                <h1>Circular Economy Analytics</h1>
              </div>
            </div>

            <section className="kpi-grid">
              <Kpi icon={<Recycle />} value={`${totalWasteManagedVal.toLocaleString()} MT`} label="Total Waste Diverted" change="+14%" />
              <Kpi icon={<Leaf />} value={`${totalReusedVal.toLocaleString()} MT`} label="Materials Re-integrated" change="+20%" />
              <Kpi icon={<span className="co2">CO₂</span>} value={`${co2ImpactVal.toLocaleString()} MT`} label="Net Carbon Abated" change="+16%" />
              <Kpi icon={<Handshake />} value={`${reuseRateVal}%`} label="Avg Circularity Ratio" change="+8%" />
            </section>

            <section className="analytics-grid">
              <div className="panel performance">
                <div className="panel-heading"><h2><Activity /> Monthly Resource Flow (MT)</h2></div>
                <div className="performance-body">
                  <div className="reuse-ring">
                    <div><b>{reuseRateVal}%</b><span>Target: 80%</span></div>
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

        {/* 10. NOTIFICATIONS VIEW */}
        {active === 'Notifications' && (
          <div className="page-container">
            <div className="page-header">
              <div>
                <p className="eyebrow"><span /> ACTIVITY LOG</p>
                <h1>Notifications & Alerts</h1>
              </div>
              <div className="page-actions">
                <button className="btn-secondary" onClick={markAllNotifsRead}>Mark All as Read</button>
                <button className="btn-delete" onClick={clearAllNotifs}>Clear Notifications</button>
              </div>
            </div>

            <div className="settings-section">
              {notifications.map(n => (
                <div key={n.id} className="entity-card" style={{ borderLeft: n.read ? '1px solid #17464a' : '4px solid #3be77d' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '14px', color: '#fff' }}>{n.title}</strong>
                    <span style={{ fontSize: '11px', color: '#68e798' }}>{n.time}</span>
                  </div>
                  <p style={{ margin: '4px 0', fontSize: '12px', color: '#a7c0bb' }}>{n.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 11. SETTINGS VIEW */}
        {active === 'Settings' && (
          <div className="page-container">
            <div className="page-header">
              <div>
                <p className="eyebrow"><span /> CONFIGURATION</p>
                <h1>Facility & Platform Settings</h1>
              </div>
            </div>

            <div className="settings-section">
              <div className="settings-box">
                <h2>Company & Facility Profile</h2>
                <div className="form-row">
                  <div className="form-group">
                    <label>Enterprise Name</label>
                    <input
                      className="form-input"
                      value={userProfile.orgName}
                      onChange={e => setUserProfile({ ...userProfile, orgName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Facility Identification Code</label>
                    <input
                      className="form-input"
                      value={userProfile.facilityCode}
                      onChange={e => setUserProfile({ ...userProfile, facilityCode: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-row" style={{ marginTop: '12px' }}>
                  <div className="form-group">
                    <label>Admin User Name</label>
                    <input
                      className="form-input"
                      value={userProfile.name}
                      onChange={e => setUserProfile({ ...userProfile, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Admin Contact Email</label>
                    <input
                      className="form-input"
                      value={userProfile.email}
                      onChange={e => setUserProfile({ ...userProfile, email: e.target.value })}
                    />
                  </div>
                </div>
                <button
                  className="btn-primary"
                  style={{ marginTop: '16px' }}
                  onClick={() => alert('Facility settings successfully saved!')}
                >
                  <Check size={16} /> Save Profile Settings
                </button>
              </div>

              <div className="settings-box">
                <h2>Data & Cache Management</h2>
                <p style={{ fontSize: '12px', color: '#a7bcba', lineHeight: '1.5' }}>
                  Reset or refresh your local database cache with default factory waste records.
                </p>
                <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
                  <button
                    className="btn-secondary"
                    onClick={() => {
                      setCompanies(defaultCompanies);
                      setInventory(defaultInventory);
                      setOrders(defaultOrders);
                      setQuotations(defaultQuotations);
                      setShipments(defaultShipments);
                      alert('Data restored to factory defaults.');
                    }}
                  >
                    Restore Demo Seed Data
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => {
                      if (confirm('Clear all local data?')) {
                        localStorage.clear();
                        window.location.reload();
                      }
                    }}
                  >
                    Clear All Cache & Reload
                  </button>
                </div>
              </div>
            </div>
          </div>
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

      {/* MODAL: CREATE RFQ / QUOTATION */}
      {modalType === 'quote' && (
        <div className="modal-backdrop" onClick={() => setModalType(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2><FileText size={20} /> Request for Quotation (RFQ)</h2>
              <button className="modal-close" onClick={() => setModalType(null)}><X size={18} /></button>
            </div>
            <form onSubmit={handleAddQuotation}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Partner / Supplier Name</label>
                  <input
                    className="form-input"
                    value={quoteForm.partnerName}
                    onChange={e => setQuoteForm({ ...quoteForm, partnerName: e.target.value })}
                    placeholder="e.g. PolyMelt Circular Plastics"
                  />
                </div>
                <div className="form-group">
                  <label>Material Required *</label>
                  <input
                    required
                    className="form-input"
                    value={quoteForm.materialName}
                    onChange={e => setQuoteForm({ ...quoteForm, materialName: e.target.value })}
                    placeholder="e.g. HDPE Flakes"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Requested Volume *</label>
                    <input
                      required
                      type="number"
                      className="form-input"
                      value={quoteForm.quantity}
                      onChange={e => setQuoteForm({ ...quoteForm, quantity: e.target.value })}
                      placeholder="e.g. 600"
                    />
                  </div>
                  <div className="form-group">
                    <label>Target Bid Price (₹)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={quoteForm.targetPrice}
                      onChange={e => setQuoteForm({ ...quoteForm, targetPrice: e.target.value })}
                      placeholder="e.g. 42000"
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setModalType(null)}>Cancel</button>
                <button type="submit" className="btn-primary"><Plus size={16} /> Submit RFQ</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: SCHEDULE SHIPMENT */}
      {modalType === 'shipment' && (
        <div className="modal-backdrop" onClick={() => setModalType(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2><Truck size={20} /> Schedule Scrap Logistics Pickup</h2>
              <button className="modal-close" onClick={() => setModalType(null)}><X size={18} /></button>
            </div>
            <form onSubmit={handleAddShipment}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Pickup Origin (Factory) *</label>
                    <input
                      required
                      className="form-input"
                      value={shipForm.origin}
                      onChange={e => setShipForm({ ...shipForm, origin: e.target.value })}
                      placeholder="e.g. EcoTextiles Mill #1"
                    />
                  </div>
                  <div className="form-group">
                    <label>Destination (Recycler) *</label>
                    <input
                      required
                      className="form-input"
                      value={shipForm.destination}
                      onChange={e => setShipForm({ ...shipForm, destination: e.target.value })}
                      placeholder="e.g. PolyMelt Processing Center"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Material & Quantity</label>
                    <input
                      required
                      className="form-input"
                      value={shipForm.material}
                      onChange={e => setShipForm({ ...shipForm, material: e.target.value })}
                      placeholder="e.g. Cotton Cutting Scraps"
                    />
                  </div>
                  <div className="form-group">
                    <label>Estimated Load (kg/MT)</label>
                    <input
                      className="form-input"
                      value={shipForm.quantity}
                      onChange={e => setShipForm({ ...shipForm, quantity: e.target.value })}
                      placeholder="e.g. 500 kg"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Logistics Carrier</label>
                    <select
                      className="form-select"
                      value={shipForm.carrier}
                      onChange={e => setShipForm({ ...shipForm, carrier: e.target.value })}
                    >
                      <option value="GreenHaul Logistics">GreenHaul Logistics</option>
                      <option value="BlueDart Industrial">BlueDart Industrial</option>
                      <option value="EcoFreight Express">EcoFreight Express</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Designated Vehicle Number</label>
                    <input
                      className="form-input"
                      value={shipForm.vehicleNo}
                      onChange={e => setShipForm({ ...shipForm, vehicleNo: e.target.value })}
                      placeholder="e.g. GJ-01-AX-9921"
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setModalType(null)}>Cancel</button>
                <button type="submit" className="btn-primary"><Truck size={16} /> Confirm Dispatch</button>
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
