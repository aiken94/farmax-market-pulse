import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Users, 
  ShoppingBag, 
  Wallet, 
  AlertTriangle, 
  ShieldCheck, 
  Menu, 
  X, 
  Phone, 
  ChevronRight, 
  ArrowUpRight, 
  ArrowDownRight,
  Filter,
  Plus,
  CheckCircle2,
  Clock,
  MessageSquare,
  Smartphone,
  Info,
  History,
  Calculator,
  LogOut,
  MapPin,
  ChevronLeft
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { format } from 'date-fns';
import { toast, Toaster } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

import { 
  db, 
  Member, 
  MarketPrice, 
  HarvestListing, 
  Loan, 
  IncidentReport, 
  ChemicalLog,
  INITIAL_MEMBERS,
  INITIAL_PRICES,
  INITIAL_HARVESTS,
  INITIAL_LOANS,
  GENERATE_PRICE_HISTORY,
  states,
  crops
} from './lib/mockData';

// --- Types ---
type View = 'landing' | 'onboarding' | 'dashboard' | 'prices' | 'marketplace' | 'loans' | 'incidents' | 'admin' | 'ussd';

// --- Helper Components ---
const Card = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-100 p-6 ${className}`}>
    {children}
  </div>
);

const Button = ({ children, onClick, variant = 'primary', className = "", disabled = false, type = 'button' }: { children: React.ReactNode, onClick?: () => void, variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger', className?: string, disabled?: boolean, type?: 'button' | 'submit' }) => {
  const variants = {
    primary: "bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800",
    secondary: "bg-orange-500 text-white hover:bg-orange-600 active:bg-orange-700",
    outline: "border border-slate-200 text-slate-700 hover:bg-slate-50",
    ghost: "text-slate-600 hover:bg-slate-100",
    danger: "bg-red-50 text-red-600 hover:bg-red-100",
  };
  return (
    <button 
      type={type}
      disabled={disabled}
      onClick={onClick} 
      className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const Badge = ({ children, variant = 'info', className = "" }: { children: React.ReactNode, variant?: 'success' | 'warning' | 'danger' | 'info', className?: string }) => {
  const variants = {
    success: "bg-emerald-50 text-emerald-700 border-emerald-100",
    warning: "bg-amber-50 text-amber-700 border-amber-100",
    danger: "bg-red-50 text-red-700 border-red-100",
    info: "bg-blue-50 text-blue-700 border-blue-100",
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

// --- Main App Component ---
export default function App() {
  const [view, setView] = useState<View>('landing');
  const [user, setUser] = useState<Member | null>(null);
  const [members, setMembers] = useState<Member[]>(() => db.get('members', INITIAL_MEMBERS));
  const [prices, setPrices] = useState<MarketPrice[]>(() => db.get('prices', INITIAL_PRICES));
  const [harvests, setHarvests] = useState<HarvestListing[]>(() => db.get('harvests', INITIAL_HARVESTS));
  const [loans, setLoans] = useState<Loan[]>(() => db.get('loans', INITIAL_LOANS));
  const [incidents, setIncidents] = useState<IncidentReport[]>(() => db.get('incidents', []));
  const [chemicalLogs, setChemicalLogs] = useState<ChemicalLog[]>(() => db.get('chemicalLogs', []));
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [ussdNotifications, setUssdNotifications] = useState<string[]>([]);

  // Sync state to localStorage
  useEffect(() => { db.set('members', members); }, [members]);
  useEffect(() => { db.set('prices', prices); }, [prices]);
  useEffect(() => { db.set('harvests', harvests); }, [harvests]);
  useEffect(() => { db.set('loans', loans); }, [loans]);
  useEffect(() => { db.set('incidents', incidents); }, [incidents]);
  useEffect(() => { db.set('chemicalLogs', chemicalLogs); }, [chemicalLogs]);

  const addUssd = (msg: string) => {
    setUssdNotifications(prev => [msg, ...prev].slice(0, 5));
    toast.info("New SMS Notification", { description: msg });
  };

  // --- Views ---

  const LandingPage = () => (
    <div className="flex flex-col w-full">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center pt-20">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://storage.googleapis.com/dala-prod-public-storage/generated-images/809e3a3d-32d6-4224-943d-99d5e434afa2/hero-farmland-9df4739a-1782960859541.webp" 
            className="w-full h-full object-cover brightness-[0.4]"
            alt="Nigerian Farmland"
          />
        </div>
        <div className="container mx-auto px-6 relative z-10 text-white">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              Empowering Nigerian Farmers through <span className="text-emerald-400">Transparency</span> and Co-operative Power.
            </h1>
            <p className="text-base sm:text-lg md:text-xl mb-10 text-slate-200 leading-relaxed">
              Farmax provides the infrastructure for rural farmers to organize, access fair markets, and secure funding with total visibility into crop pricing trends.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button onClick={() => setView('onboarding')} variant="primary" className="text-lg px-8 py-4">
                Join Co-operative
              </Button>
              <Button onClick={() => setView('prices')} variant="outline" className="text-lg px-8 py-4 bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20">
                Track Market Prices
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-24 bg-slate-50">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row gap-16 items-center">
            <div className="flex-1">
              <img 
                src="https://storage.googleapis.com/dala-prod-public-storage/generated-images/809e3a3d-32d6-4224-943d-99d5e434afa2/cooperative-meeting-e9ce409e-1782960857785.webp" 
                className="rounded-2xl shadow-2xl"
                alt="Cooperative Meeting"
              />
            </div>
            <div className="flex-1">
              <Badge>ABOUT FARMAX</Badge>
              <h2 className="text-4xl font-bold mt-4 mb-6 text-slate-900">Solving Market Opacity for the Nigerian Farmer</h2>
              <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                In 2025, rice prices in Nigeria crashed from ₦240,000 to ₦80,000. Many farmers sold at a loss because they lacked historical context and collective bargaining power. Farmax was built to ensure this never happens again.
              </p>
              <div className="space-y-4">
                {[
                  "Legally recognized co-operative registration (CAC/SCUML).",
                  "Real-time visibility into regional price data.",
                  "Direct connectivity to bulk off-takers and buyers.",
                  "Low-tech USSD support for non-smartphone users."
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="mt-1 bg-emerald-100 p-1 rounded-full">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    </div>
                    <span className="text-slate-700 font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-24">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl font-bold mb-4">Comprehensive Co-operative Infrastructure</h2>
            <p className="text-slate-600">Everything you need to run a successful, compliant, and profitable agricultural co-operative.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { 
                icon: <ShieldCheck className="w-8 h-8 text-emerald-600" />, 
                title: "Compliance & KYC", 
                desc: "Full member verification with BVN/NIN integration and digital ID uploads for CAC compliance." 
              },
              { 
                icon: <TrendingUp className="w-8 h-8 text-blue-600" />, 
                title: "Price Intelligence", 
                desc: "Historical charts mapping trends across all 36 states and major local government areas." 
              },
              { 
                icon: <Wallet className="w-8 h-8 text-orange-600" />, 
                title: "Loan Management", 
                desc: "Apply for government loans and calculate exact break-even volumes based on interest." 
              },
              { 
                icon: <ShoppingBag className="w-8 h-8 text-purple-600" />, 
                title: "Market Connect", 
                desc: "Direct link to bulk buyers with price-match alerts when buyers meet your cooperative's threshold." 
              },
              { 
                icon: <AlertTriangle className="w-8 h-8 text-red-600" />, 
                title: "Risk Mitigation", 
                desc: "Geo-tagged conflict reporter and a community knowledge base for pest and weed management." 
              },
              { 
                icon: <Smartphone className="w-8 h-8 text-slate-600" />, 
                title: "Offline Support", 
                desc: "Built-in SMS and USSD gateways to ensure even farmers in the remotest areas stay informed." 
              }
            ].map((s, i) => (
              <Card key={i} className="hover:border-emerald-200 hover:shadow-md transition-all group">
                <div className="mb-4 bg-slate-50 w-16 h-16 rounded-xl flex items-center justify-center group-hover:bg-emerald-50 transition-colors">
                  {s.icon}
                </div>
                <h3 className="text-xl font-bold mb-2">{s.title}</h3>
                <p className="text-slate-600 leading-relaxed">{s.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Price Preview */}
      <section className="py-24 bg-slate-900 text-white overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-16 items-center">
            <div className="lg:w-1/3">
              <Badge variant="info" className="mb-4">LIVE DATA</Badge>
              <h2 className="text-4xl font-bold mb-6">Market Price Intelligence</h2>
              <p className="text-slate-400 mb-8">
                Don't sell blindly. See how crop prices are moving in your region. Our 2025 analytics help you predict the next market shift.
              </p>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-slate-300">Rice (50kg Bag)</span>
                    <span className="text-emerald-400 font-bold">₦95,000</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-emerald-500">
                    <ArrowUpRight className="w-4 h-4" /> 2.4% from last week
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-slate-300">Maize (Ton)</span>
                    <span className="text-red-400 font-bold">₦165,000</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-red-500">
                    <ArrowDownRight className="w-4 h-4" /> 1.2% from last week
                  </div>
                </div>
              </div>
              <Button onClick={() => setView('prices')} variant="primary" className="mt-8 w-full">
                View Full Dashboard
              </Button>
            </div>
            <div className="lg:w-2/3 w-full h-[400px] bg-white/5 rounded-2xl p-6 border border-white/10 backdrop-blur-sm">
               <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={GENERATE_PRICE_HISTORY('Rice')}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₦${v/1000}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                    itemStyle={{ color: '#10b981' }}
                  />
                  <Area type="monotone" dataKey="price" stroke="#10b981" fillOpacity={1} fill="url(#colorPrice)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
              <p className="text-center text-xs text-slate-500 mt-4">Simulated: Rice Price Crash 2024-2025 (₦/Ton)</p>
            </div>
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section id="roadmap" className="py-24">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold">Our Roadmap</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { q: "Q2 2025", title: "MVP Launch", desc: "Lagos & Abuja co-operative registration and price tracker pilot." },
              { q: "Q3 2025", title: "State Expansion", desc: "Expanding to 5 northern states (Kano, Kaduna, Kebbi, etc)." },
              { q: "Q4 2025", title: "Mobile & Wallet", desc: "Digital wallet integration for direct loan disbursements." },
              { q: "2026", title: "National Scale", desc: "Full national coverage and commodity exchange integration." }
            ].map((r, i) => (
              <div key={i} className="relative">
                <div className="text-emerald-600 font-bold mb-2">{r.q}</div>
                <div className="w-4 h-4 rounded-full bg-emerald-600 mb-4" />
                <h3 className="text-xl font-bold mb-2">{r.title}</h3>
                <p className="text-slate-600">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-24 bg-emerald-900 text-white">
        <div className="container mx-auto px-6 text-center">
          <Badge variant="info" className="mb-6 bg-emerald-800 border-emerald-700 text-emerald-200">OUR MISSION</Badge>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold max-w-4xl mx-auto leading-tight mb-8">
            To build agricultural resilience by creating transparent markets and legally recognized farmer co-operatives across Nigeria.
          </h2>
          <p className="text-emerald-200 text-lg max-w-2xl mx-auto leading-relaxed">
            We believe every Nigerian farmer — from the rice paddies of Kebbi to the cassava fields of Benue — deserves access to fair pricing, collective bargaining power, and government support.
          </p>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-24 bg-slate-50">
        <div className="container mx-auto px-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 md:p-12 shadow-xl flex flex-col md:flex-row gap-10 md:gap-16">
            <div className="md:w-1/2">
              <h2 className="text-3xl sm:text-4xl font-bold mb-6">Let's build a stronger market together.</h2>
              <p className="text-slate-600 mb-8">Have questions about registration or need help with the platform? Our regional secretariats are here for you.</p>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="bg-emerald-100 p-3 rounded-full"><Phone className="w-5 h-5 text-emerald-600" /></div>
                  <div>
                    <div className="text-sm text-slate-500">Regional Hotline</div>
                    <div className="font-bold">+234 800 FARMAX</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="bg-blue-100 p-3 rounded-full"><MessageSquare className="w-5 h-5 text-blue-600" /></div>
                  <div>
                    <div className="text-sm text-slate-500">WhatsApp Support</div>
                    <div className="font-bold">Chat with us</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="bg-purple-100 p-3 rounded-full"><MapPin className="w-5 h-5 text-purple-600" /></div>
                  <div>
                    <div className="text-sm text-slate-500">Head Secretariat</div>
                    <div className="font-bold">12 Agric Road, Kano, Nigeria</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="md:w-1/2">
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast.success("Message sent! We will contact you soon."); }}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input placeholder="Full Name" className="p-3 border rounded-lg w-full focus:ring-2 focus:ring-emerald-500 outline-none" required />
                  <input placeholder="Phone Number" className="p-3 border rounded-lg w-full focus:ring-2 focus:ring-emerald-500 outline-none" required />
                </div>
                <input placeholder="Email Address" className="p-3 border rounded-lg w-full focus:ring-2 focus:ring-emerald-500 outline-none" required />
                <textarea placeholder="Tell us about your farm or co-operative..." className="p-3 border rounded-lg w-full h-32 focus:ring-2 focus:ring-emerald-500 outline-none" required></textarea>
                <Button type="submit" className="w-full py-4">Send Message</Button>
                <div className="pt-4 border-t border-slate-100">
                  <p className="text-sm font-medium text-slate-700 mb-2">Subscribe to our newsletter</p>
                  <div className="flex gap-2">
                    <input placeholder="Your email address" type="email" className="flex-1 p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" required />
                    <Button type="button" onClick={() => toast.success("Subscribed to newsletter!")} variant="secondary">Subscribe</Button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-white/10">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 text-white font-bold text-2xl">
            <div className="w-8 h-8 bg-emerald-500 rounded flex items-center justify-center">F</div>
            FARMAX
          </div>
          <div className="text-sm">
            © 2025 Farmax Agricultural Co-operative Infrastructure. All rights reserved.
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white">Privacy</a>
            <a href="#" className="hover:text-white">Terms</a>
            <a href="#" className="hover:text-white">CAC/SCUML Compliance</a>
          </div>
        </div>
      </footer>
    </div>
  );

  const OnboardingFlow = () => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState<Partial<Member>>({
      fullName: '',
      phone: '',
      bvn: '',
      nin: '',
      state: 'Kano',
      lga: '',
      secretariatAddress: '',
      primaryCrop: 'Rice',
      commonBond: '',
      role: 'farmer'
    });

    const handleNext = () => setStep(s => s + 1);
    const handleBack = () => setStep(s => s - 1);
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const newMember: Member = {
        ...formData as Member,
        id: `m${Date.now()}`,
        status: 'pending',
        registrationDate: new Date().toISOString(),
        idUrl: 'https://via.placeholder.com/150'
      };
      setMembers([...members, newMember]);
      setUser(newMember);
      addUssd("Welcome to Farmax! Your co-operative membership is pending approval. Use *347*1# to check status.");
      setView('dashboard');
      toast.success("Registration Submitted Successfully!");
    };

    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <Card className="max-w-xl w-full">
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
               <h2 className="text-2xl font-bold">Farmer Registration</h2>
               <span className="text-sm text-slate-500">Step {step} of 4</span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full">
              <div className="h-full bg-emerald-600 rounded-full transition-all" style={{ width: `${(step/4)*100}%` }} />
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <h3 className="font-bold text-lg">Personal Information</h3>
                  <div>
                    <label className="block text-sm font-medium mb-1">Full Name (as on ID)</label>
                    <input 
                      required
                      value={formData.fullName}
                      onChange={e => setFormData({...formData, fullName: e.target.value})}
                      className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" 
                      placeholder="e.g. Musa Ibrahim" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone Number</label>
                    <input 
                      required
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                      className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" 
                      placeholder="080 000 0000" 
                    />
                  </div>
                  <Button onClick={handleNext} className="w-full">Continue</Button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                   <h3 className="font-bold text-lg">KYC & Verification</h3>
                   <div className="p-4 bg-amber-50 text-amber-700 rounded-lg text-sm mb-4">
                    Data will be used for CAC and SCUML compliance registration.
                   </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">BVN Number</label>
                      <input 
                        required
                        value={formData.bvn}
                        onChange={e => setFormData({...formData, bvn: e.target.value})}
                        className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" 
                        placeholder="11 digits" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">NIN Number</label>
                      <input 
                        required
                        value={formData.nin}
                        onChange={e => setFormData({...formData, nin: e.target.value})}
                        className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" 
                        placeholder="11 digits" 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Upload ID Card (Voter, National, or International)</label>
                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:bg-slate-50 cursor-pointer">
                      <Plus className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                      <div className="text-sm text-slate-500">Tap to upload or take a photo</div>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <Button onClick={handleBack} variant="outline" className="flex-1">Back</Button>
                    <Button onClick={handleNext} className="flex-1">Continue</Button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <h3 className="font-bold text-lg">Farm & Co-operative Location</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">State</label>
                      <select 
                        value={formData.state}
                        onChange={e => setFormData({...formData, state: e.target.value})}
                        className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        {['Kano', 'Kaduna', 'Kebbi', 'Jigawa', 'Benue', 'Taraba', 'Niger'].map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">LGA</label>
                      <input 
                        required
                        value={formData.lga}
                        onChange={e => setFormData({...formData, lga: e.target.value})}
                        className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" 
                        placeholder="e.g. Kura" 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Secretariat Address</label>
                    <input 
                      required
                      value={formData.secretariatAddress}
                      onChange={e => setFormData({...formData, secretariatAddress: e.target.value})}
                      className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" 
                      placeholder="Nearest LGA office or union office" 
                    />
                  </div>
                  <div className="flex gap-4">
                    <Button onClick={handleBack} variant="outline" className="flex-1">Back</Button>
                    <Button onClick={handleNext} className="flex-1">Continue</Button>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <h3 className="font-bold text-lg">Production Details</h3>
                  <div>
                    <label className="block text-sm font-medium mb-1">Primary Crop</label>
                    <select 
                      value={formData.primaryCrop}
                      onChange={e => setFormData({...formData, primaryCrop: e.target.value})}
                      className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {['Rice', 'Maize', 'Cassava', 'Yam', 'Tomatoes', 'Soybeans'].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Common Bond Affiliation</label>
                    <input 
                      required
                      value={formData.commonBond}
                      onChange={e => setFormData({...formData, commonBond: e.target.value})}
                      className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" 
                      placeholder="Union name or village group" 
                    />
                    <p className="text-xs text-slate-500 mt-1">Proof of association for loan eligibility.</p>
                  </div>
                  <div className="flex gap-4 pt-4">
                    <Button onClick={handleBack} variant="outline" className="flex-1">Back</Button>
                    <Button type="submit" className="flex-1">Complete Registration</Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </Card>
      </div>
    );
  };

  const Sidebar = () => (
    <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ${isMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
      <div className="p-6">
        <div className="flex items-center gap-2 font-bold text-2xl mb-10">
          <div className="w-8 h-8 bg-emerald-500 rounded flex items-center justify-center">F</div>
          FARMAX
        </div>
        
        <nav className="space-y-2">
          {[
            { id: 'dashboard', icon: <LayoutDashboard className="w-5 h-5" />, label: "Overview" },
            { id: 'prices', icon: <TrendingUp className="w-5 h-5" />, label: "Price Tracker" },
            { id: 'marketplace', icon: <ShoppingBag className="w-5 h-5" />, label: "Marketplace" },
            { id: 'loans', icon: <Wallet className="w-5 h-5" />, label: "Loan Portal" },
            { id: 'incidents', icon: <AlertTriangle className="w-5 h-5" />, label: "Logs & Reports" },
            { id: 'admin', icon: <ShieldCheck className="w-5 h-5" />, label: "Admin Panel" }
          ].map(item => (
            <button
              key={item.id}
              onClick={() => { setView(item.id as View); setIsMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${view === item.id ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="absolute bottom-0 w-full p-6 border-t border-white/5">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold">
            {user?.fullName?.charAt(0) || 'U'}
          </div>
          <div className="overflow-hidden">
            <div className="font-bold text-sm truncate">{user?.fullName || 'Guest User'}</div>
            <div className="text-xs text-slate-500 truncate">{user?.phone || 'Not Logged In'}</div>
          </div>
        </div>
        <Button 
          variant="outline" 
          className="w-full border-white/10 text-slate-400 hover:text-white hover:bg-white/5" 
          onClick={() => { setView('landing'); setUser(null); }}
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </Button>
      </div>
    </div>
  );

  const DashboardView = () => (
    <div className="p-6 lg:ml-64 bg-slate-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Welcome back, {user?.fullName || 'Farmer'}!</h1>
        <p className="text-slate-500">Here is what's happening in your co-operative today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="flex flex-col">
          <span className="text-slate-500 text-sm mb-1">Your Approved Volume</span>
          <span className="text-2xl font-bold">42.5 Tons</span>
          <div className="mt-4 flex items-center gap-2 text-xs">
            <Badge variant="success">Rice (Foundation)</Badge>
          </div>
        </Card>
        <Card>
          <span className="text-slate-500 text-sm mb-1">Market Benchmark</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold">₦95,000</span>
            <span className="text-xs text-emerald-600 flex items-center"><ArrowUpRight className="w-3 h-3"/> 2%</span>
          </div>
          <p className="text-xs text-slate-400 mt-4">Kano State Avg (50kg Bag)</p>
        </Card>
        <Card>
          <span className="text-slate-500 text-sm mb-1">Outstanding Loans</span>
          <span className="text-2xl font-bold">₦450,000</span>
          <div className="mt-4 flex items-center gap-2 text-xs">
             <div className="w-full h-1 bg-slate-100 rounded-full">
              <div className="h-full bg-orange-500 rounded-full w-1/4" />
             </div>
             <span>25%</span>
          </div>
        </Card>
        <Card>
          <span className="text-slate-500 text-sm mb-1">Active Offers</span>
          <span className="text-2xl font-bold">3</span>
          <div className="mt-4 text-xs text-blue-600 font-medium">
            2 new bulk purchase requests
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="h-[400px]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold">Regional Price Trend (Rice)</h3>
              <select className="text-sm border-none bg-slate-50 rounded-lg p-1 outline-none">
                <option>Last 6 Months</option>
                <option>Last 12 Months</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height="80%">
              <LineChart data={GENERATE_PRICE_HISTORY('Rice')}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₦${v/1000}k`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="price" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>
        <div>
          <Card className="h-full">
            <h3 className="font-bold mb-6">Recent Alerts</h3>
            <div className="space-y-6">
              {[
                { icon: <ShieldCheck className="w-5 h-5 text-emerald-600"/>, title: "Membership Approved", time: "2h ago", desc: "Your verification is complete." },
                { icon: <ShoppingBag className="w-5 h-5 text-blue-600"/>, title: "New Off-taker Offer", time: "5h ago", desc: "Olam Agri offered ₦92,000/ton." },
                { icon: <AlertTriangle className="w-5 h-5 text-amber-600"/>, title: "Weather Advisory", time: "1d ago", desc: "Heavy rain expected in Kura area." }
              ].map((alert, i) => (
                <div key={i} className="flex gap-4">
                  <div className="flex-shrink-0 mt-1">{alert.icon}</div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-bold text-sm">{alert.title}</span>
                      <span className="text-xs text-slate-400">{alert.time}</span>
                    </div>
                    <p className="text-xs text-slate-500">{alert.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-8">View All Activity</Button>
          </Card>
        </div>
      </div>
    </div>
  );

  const PriceTrackerView = () => {
    const [selectedCrop, setSelectedCrop] = useState('Rice');
    const [selectedState, setSelectedState] = useState('Kano');
    
    return (
      <div className="p-6 lg:ml-64 bg-slate-50 min-h-screen">
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Market Price Transparency</h1>
            <p className="text-slate-500">Track and report local market prices across Nigeria.</p>
          </div>
          <div className="flex flex-wrap gap-2">
             <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select 
                  value={selectedCrop} 
                  onChange={e => setSelectedCrop(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-white border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 appearance-none"
                >
                  {crops.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
             </div>
             <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select 
                  value={selectedState} 
                  onChange={e => setSelectedState(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-white border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 appearance-none"
                >
                  {states.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
           <div className="lg:col-span-3 space-y-8">
              <Card className="h-[500px]">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold">{selectedCrop} Price History in {selectedState}</h3>
                  <div className="flex gap-4">
                     <div className="flex items-center gap-2 text-sm">
                        <div className="w-3 h-3 rounded-full bg-emerald-500" />
                        <span>Current Trend</span>
                     </div>
                     <div className="flex items-center gap-2 text-sm">
                        <div className="w-3 h-3 rounded-full bg-slate-200" />
                        <span>Previous Year</span>
                     </div>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height="85%">
                  <AreaChart data={GENERATE_PRICE_HISTORY(selectedCrop)}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₦${v/1000}k`} />
                    <Tooltip />
                    <Area type="monotone" dataKey="price" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <Card>
                    <h3 className="font-bold mb-4">Submit Local Price</h3>
                    <form className="space-y-4" onSubmit={e => { e.preventDefault(); toast.success("Price data submitted for verification."); }}>
                       <div>
                          <label className="block text-sm font-medium mb-1">Specific Market Name</label>
                          <input className="w-full p-2 border rounded-lg outline-none" placeholder="e.g. Sabon Gari Market" required />
                       </div>
                       <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">Price (₦)</label>
                            <input type="number" className="w-full p-2 border rounded-lg outline-none" placeholder="Per 50kg bag" required />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">Unit</label>
                            <select className="w-full p-2 border rounded-lg outline-none">
                               <option>50kg Bag</option>
                               <option>100kg Bag</option>
                               <option>Ton</option>
                               <option>Mudu</option>
                            </select>
                          </div>
                       </div>
                       <Button type="submit" className="w-full">Submit for Aggregation</Button>
                    </form>
                 </Card>
                 <Card>
                    <h3 className="font-bold mb-4">Price Anomaly Warning</h3>
                    <div className="p-4 bg-red-50 border border-red-100 rounded-xl">
                       <div className="flex gap-3 mb-2">
                          <AlertTriangle className="w-5 h-5 text-red-600" />
                          <span className="font-bold text-red-700">Rapid Price Fluctuation</span>
                       </div>
                       <p className="text-sm text-red-600">
                          Rice prices in {selectedState} have dropped by 12% in the last 48 hours. Farmers are advised to wait for co-operative guidance before large sales.
                       </p>
                    </div>
                    <p className="text-xs text-slate-500 mt-4 italic">Reference: 2025 Market Crash Prevention Protocol.</p>
                 </Card>
              </div>
           </div>

           <div className="space-y-6">
              <h3 className="font-bold">Real-time Feed</h3>
              {prices.map((p, i) => (
                <div key={i} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                   <div className="flex justify-between items-start mb-2">
                      <span className="font-bold">{p.crop}</span>
                      <span className="text-emerald-600 font-bold">₦{p.price.toLocaleString()}</span>
                   </div>
                   <div className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {p.location}
                   </div>
                   <div className="text-[10px] text-slate-400 mt-2">
                      Verified {format(new Date(p.date), 'h:mm a')}
                   </div>
                </div>
              ))}
              <Button variant="outline" className="w-full">View Global Map</Button>
           </div>
        </div>
      </div>
    );
  };

  const MarketplaceView = () => (
    <div className="p-6 lg:ml-64 bg-slate-50 min-h-screen">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Buyer Connectivity</h1>
          <p className="text-slate-500">List your harvest and connect with bulk off-takers.</p>
        </div>
        <Button onClick={() => toast("Listing form opening...")} variant="primary">
          <Plus className="w-4 h-4" /> List New Harvest
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 space-y-6">
            <h3 className="font-bold">Your Active Listings</h3>
            {harvests.map((h, i) => (
              <Card key={i} className="hover:border-emerald-200 transition-all">
                 <div className="flex justify-between items-start mb-4">
                    <div>
                       <Badge variant="success">{h.crop}</Badge>
                       <h4 className="text-xl font-bold mt-2">{h.volume} Tons Available</h4>
                       <p className="text-sm text-slate-500">{h.location}</p>
                    </div>
                    <div className="text-right">
                       <div className="text-xs text-slate-500">Min. Price</div>
                       <div className="text-lg font-bold">₦{h.minPrice.toLocaleString()}/t</div>
                    </div>
                 </div>
                 <div className="flex items-center gap-4 pt-4 border-t border-slate-50">
                    <div className="flex items-center gap-2 text-sm text-blue-600 font-medium">
                       <Clock className="w-4 h-4" /> 2 New Offers
                    </div>
                    <Button variant="outline" className="text-xs py-1 h-auto">View Offers</Button>
                 </div>
              </Card>
            ))}

            <h3 className="font-bold mt-12">Verified Off-takers</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {[
                 { name: "Olam Agri", focus: "Rice, Maize", rating: "4.9/5", status: "Active" },
                 { name: "Dangote Group", focus: "Sugar, Tomatoes", rating: "4.8/5", status: "Active" },
                 { name: "AFEX", focus: "Commodity Exchange", rating: "5.0/5", status: "Active" },
                 { name: "WACOT", focus: "Rice Processing", rating: "4.7/5", status: "Active" }
               ].map((o, i) => (
                 <Card key={i} className="flex gap-4 items-center">
                    <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center font-bold text-slate-400">
                       {o.name.charAt(0)}
                    </div>
                    <div>
                       <div className="font-bold text-sm">{o.name}</div>
                       <div className="text-xs text-slate-500">Buying {o.focus}</div>
                       <div className="text-[10px] mt-1 text-emerald-600 font-bold">{o.rating} Verified</div>
                    </div>
                    <Button variant="ghost" className="ml-auto px-2"><ChevronRight className="w-4 h-4"/></Button>
                 </Card>
               ))}
            </div>
         </div>

         <div className="space-y-6">
            <Card className="bg-emerald-900 text-white">
               <h3 className="font-bold mb-4">Match Alert Settings</h3>
               <p className="text-sm text-emerald-100 mb-6">
                  Get notified when a buyer places an offer above your threshold.
               </p>
               <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm">
                     <span>Auto-Match Rice</span>
                     <div className="w-10 h-5 bg-emerald-500 rounded-full relative">
                        <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full" />
                     </div>
                  </div>
                  <div className="text-xs text-emerald-200">
                     Current Threshold: ₦92,000/ton
                  </div>
                  <Button className="w-full bg-white text-emerald-900 hover:bg-emerald-50">Adjust Threshold</Button>
               </div>
            </Card>

            <Card>
               <h3 className="font-bold mb-4">Market Advice</h3>
               <div className="p-3 bg-blue-50 text-blue-700 rounded-lg text-sm">
                  Historical data suggests prices rise by 15% in late August. Consider holding 30% of harvest if storage is available.
               </div>
            </Card>
         </div>
      </div>
    </div>
  );

  const LoanPortalView = () => {
    const [loanAmount, setLoanAmount] = useState(500000);
    const [interest, setInterest] = useState(5);
    const [marketPrice, setMarketPrice] = useState(95000);

    const breakEven = useMemo(() => {
      const totalRepay = loanAmount + (loanAmount * (interest / 100));
      return (totalRepay / marketPrice).toFixed(2);
    }, [loanAmount, interest, marketPrice]);

    return (
      <div className="p-6 lg:ml-64 bg-slate-50 min-h-screen">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Funding & Loans</h1>
          <p className="text-slate-500">Apply for government-sponsored agricultural credit.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2 space-y-8">
              <Card>
                 <h3 className="font-bold mb-6">Active Loan Overview</h3>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                       <div className="text-sm text-slate-500 mb-1">Principal</div>
                       <div className="text-xl font-bold">₦500,000</div>
                    </div>
                    <div>
                       <div className="text-sm text-slate-500 mb-1">Interest Rate</div>
                       <div className="text-xl font-bold">5% Fixed</div>
                    </div>
                    <div>
                       <div className="text-sm text-slate-500 mb-1">Status</div>
                       <Badge variant="success">Active</Badge>
                    </div>
                 </div>
                 <div className="mt-8 pt-8 border-t space-y-4">
                    <div className="flex justify-between text-sm mb-1">
                       <span className="text-slate-500">Repayment Progress</span>
                       <span className="font-bold">₦125,000 / ₦525,000</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full">
                       <div className="h-full bg-emerald-500 rounded-full w-1/4" />
                    </div>
                 </div>
              </Card>

              <Card>
                 <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
                       <Calculator className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold">Break-even Calculator</h3>
                 </div>
                 <p className="text-sm text-slate-500 mb-8">
                    Calculate how many tons of harvest you need to sell to clear your loan based on current market prices.
                 </p>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                       <div>
                          <label className="block text-sm font-medium mb-1">Loan Amount (₦)</label>
                          <input 
                            type="number" 
                            value={loanAmount} 
                            onChange={e => setLoanAmount(Number(e.target.value))}
                            className="w-full p-3 border rounded-lg"
                          />
                       </div>
                       <div>
                          <label className="block text-sm font-medium mb-1">Annual Interest (%)</label>
                          <input 
                            type="number" 
                            value={interest} 
                            onChange={e => setInterest(Number(e.target.value))}
                            className="w-full p-3 border rounded-lg"
                          />
                       </div>
                       <div>
                          <label className="block text-sm font-medium mb-1">Current Market Price (₦/Ton)</label>
                          <input 
                            type="number" 
                            value={marketPrice} 
                            onChange={e => setMarketPrice(Number(e.target.value))}
                            className="w-full p-3 border rounded-lg"
                          />
                       </div>
                    </div>
                    <div className="bg-slate-900 rounded-2xl p-8 text-white flex flex-col justify-center items-center text-center">
                       <div className="text-slate-400 text-sm mb-2">Required Harvest Volume</div>
                       <div className="text-5xl font-bold text-emerald-400 mb-2">{breakEven}</div>
                       <div className="text-xl font-bold">Tons</div>
                       <div className="mt-6 p-3 bg-white/5 rounded-lg text-xs text-slate-300">
                          To cover ₦{(loanAmount + (loanAmount * interest / 100)).toLocaleString()} total repayment.
                       </div>
                    </div>
                 </div>
              </Card>
           </div>

           <div className="space-y-6">
              <h3 className="font-bold">Available Programs</h3>
              <Card className="border-l-4 border-emerald-500">
                 <h4 className="font-bold text-sm mb-1">CBN Anchor Borrowers</h4>
                 <p className="text-xs text-slate-500 mb-4">Input financing for rice and maize farmers.</p>
                 <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-emerald-600">Apply Now</span>
                    <ChevronRight className="w-4 h-4 text-emerald-600" />
                 </div>
              </Card>
              <Card className="border-l-4 border-blue-500">
                 <h4 className="font-bold text-sm mb-1">BOA Rural Credit</h4>
                 <p className="text-xs text-slate-500 mb-4">Low-interest loans for machinery and expansion.</p>
                 <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-blue-600">Apply Now</span>
                    <ChevronRight className="w-4 h-4 text-blue-600" />
                 </div>
              </Card>
           </div>
        </div>
      </div>
    );
  };

  const IncidentLogView = () => {
    const [activeTab, setActiveTab] = useState<'conflicts' | 'pest'>('conflicts');
    
    return (
      <div className="p-6 lg:ml-64 bg-slate-50 min-h-screen">
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Risk & Incident Reports</h1>
            <p className="text-slate-500">Monitor conflicts and agricultural health in real-time.</p>
          </div>
          <Button variant="primary" onClick={() => toast("Opening reporter...")}>
            <Plus className="w-4 h-4" /> Log New Incident
          </Button>
        </div>

        <div className="flex gap-4 mb-8">
           <button 
             onClick={() => setActiveTab('conflicts')}
             className={`px-4 py-2 font-bold transition-all border-b-2 ${activeTab === 'conflicts' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400'}`}
           >
              Conflict Reports
           </button>
           <button 
             onClick={() => setActiveTab('pest')}
             className={`px-4 py-2 font-bold transition-all border-b-2 ${activeTab === 'pest' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400'}`}
           >
              Pest & Weed Knowledge Base
           </button>
        </div>

        {activeTab === 'conflicts' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
               {incidents.length === 0 ? (
                 <Card className="text-center py-20">
                    <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                       <ShieldCheck className="w-8 h-8 text-slate-300" />
                    </div>
                    <h3 className="font-bold text-lg">No active incidents reported</h3>
                    <p className="text-slate-500">Your region is currently calm.</p>
                 </Card>
               ) : (
                 incidents.map((inc, i) => (
                    <Card key={i}>
                       <div className="flex justify-between mb-4">
                          <Badge variant={inc.severity > 3 ? 'danger' : 'warning'}>Severity: {inc.severity}/5</Badge>
                          <span className="text-xs text-slate-400">{format(new Date(inc.createdAt), 'MMM d, h:mm a')}</span>
                       </div>
                       <h4 className="font-bold text-lg mb-2 capitalize">{inc.type.replace('-', ' ')}</h4>
                       <p className="text-slate-600 text-sm mb-4">{inc.description}</p>
                       <div className="flex items-center gap-2 text-xs text-slate-500">
                          <MapPin className="w-3 h-3" /> {inc.location.address}
                       </div>
                    </Card>
                 ))
               )}
            </div>
            <Card className="h-fit">
               <h3 className="font-bold mb-4">Security Advisory</h3>
               <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm mb-4">
                  Increased movement of herds reported near Kura crossing. Farmers are advised to avoid solitary work in evening hours.
               </div>
               <Button variant="outline" className="w-full">Call Emergency Liaison</Button>
            </Card>
          </div>
        ) : (
          <div className="space-y-8">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { name: "Paraquat", type: "Herbicide", efficiency: 4.5, count: 124 },
                  { name: "Atrazine", type: "Herbicide", efficiency: 4.2, count: 89 },
                  { name: "Lambda", type: "Pesticide", efficiency: 3.8, count: 56 }
                ].map((chem, i) => (
                  <Card key={i}>
                     <h4 className="font-bold">{chem.name}</h4>
                     <div className="text-xs text-slate-500 mb-4">{chem.type}</div>
                     <div className="flex items-center gap-2 mb-4">
                        <div className="flex text-amber-400">
                           {Array.from({ length: 5 }).map((_, i) => (
                             <CheckCircle2 key={i} className={`w-3 h-3 ${i < Math.floor(chem.efficiency) ? 'fill-amber-400' : 'text-slate-200'}`} />
                           ))}
                        </div>
                        <span className="text-xs font-bold">{chem.efficiency}/5</span>
                     </div>
                     <div className="text-[10px] text-slate-400">{chem.count} farmer reviews</div>
                  </Card>
                ))}
             </div>
             
             <Card>
                <h3 className="font-bold mb-6">Log Chemical Usage</h3>
                <form className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" onSubmit={e => { e.preventDefault(); toast.success("Usage logged to community base."); }}>
                   <input className="p-2 border rounded-lg" placeholder="Chemical Name" required />
                   <select className="p-2 border rounded-lg">
                      <option>Rice</option>
                      <option>Maize</option>
                      <option>Cassava</option>
                   </select>
                   <select className="p-2 border rounded-lg">
                      {[1,2,3,4,5].map(n => <option key={n} value={n}>Effectiveness: {n}</option>)}
                   </select>
                   <Button type="submit">Submit Log</Button>
                </form>
             </Card>
          </div>
        )}
      </div>
    );
  };

  const AdminPanel = () => {
    const pendingCount = members.filter(m => m.status === 'pending').length;
    
    return (
      <div className="p-6 lg:ml-64 bg-slate-50 min-h-screen">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Co-operative Admin</h1>
            <p className="text-slate-500">Manage membership and CAC/SCUML compliance.</p>
          </div>
          <Button onClick={() => window.print()} variant="outline">
            <Smartphone className="w-4 h-4" /> Export Membership Roll
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
           <Card>
              <div className="text-slate-500 text-sm">Total Members</div>
              <div className="text-3xl font-bold">{members.length}</div>
           </Card>
           <Card>
              <div className="text-slate-500 text-sm">Pending Verification</div>
              <div className="text-3xl font-bold text-orange-600">{pendingCount}</div>
           </Card>
           <Card>
              <div className="text-slate-500 text-sm">Active Secretariats</div>
              <div className="text-3xl font-bold">12</div>
           </Card>
        </div>

        <Card className="overflow-hidden p-0">
           <div className="p-6 border-b">
              <h3 className="font-bold">Member Directory</h3>
           </div>
           <div className="overflow-x-auto">
              <table className="w-full text-left">
                 <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold">
                    <tr>
                       <th className="px-6 py-4">Name</th>
                       <th className="px-6 py-4">State/LGA</th>
                       <th className="px-6 py-4">Primary Crop</th>
                       <th className="px-6 py-4">Status</th>
                       <th className="px-6 py-4">Actions</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y text-sm">
                    {members.map((m, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                         <td className="px-6 py-4">
                            <div className="font-bold">{m.fullName}</div>
                            <div className="text-xs text-slate-500">{m.phone}</div>
                         </td>
                         <td className="px-6 py-4">{m.state}, {m.lga}</td>
                         <td className="px-6 py-4">{m.primaryCrop}</td>
                         <td className="px-6 py-4">
                            <Badge variant={m.status === 'approved' ? 'success' : m.status === 'pending' ? 'warning' : 'danger'}>
                               {m.status}
                            </Badge>
                         </td>
                         <td className="px-6 py-4">
                            {m.status === 'pending' ? (
                              <div className="flex gap-2">
                                 <button 
                                   onClick={() => {
                                     setMembers(members.map(mem => mem.id === m.id ? {...mem, status: 'approved'} : mem));
                                     toast.success("Member approved");
                                   }}
                                   className="text-emerald-600 hover:bg-emerald-50 p-1 rounded"
                                 >
                                   Approve
                                 </button>
                                 <button 
                                   onClick={() => {
                                     setMembers(members.map(mem => mem.id === m.id ? {...mem, status: 'rejected'} : mem));
                                     toast.error("Member rejected");
                                   }}
                                   className="text-red-600 hover:bg-red-50 p-1 rounded"
                                 >
                                   Reject
                                 </button>
                              </div>
                            ) : (
                              <button className="text-slate-400">View ID</button>
                            )}
                         </td>
                      </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        </Card>
      </div>
    );
  };

  const UssdSimulator = () => (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[100]">
       <motion.div 
         initial={{ scale: 0.9, opacity: 0 }} 
         animate={{ scale: 1, opacity: 1 }} 
         className="w-[calc(100vw-4rem)] sm:w-80 bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-800"
       >
          <div className="bg-slate-800 p-4 flex justify-between items-center text-white">
             <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4" />
                <span className="text-xs font-bold">Offline Phone Simulator</span>
             </div>
             <div className="text-[10px] text-slate-400">Low-Tech Mode</div>
          </div>
          <div className="h-96 p-4 flex flex-col gap-3 overflow-y-auto bg-black">
             {ussdNotifications.length === 0 ? (
                <div className="mt-20 text-center text-slate-600 text-xs">
                   No incoming SMS. Actions in the app will trigger alerts here.
                </div>
             ) : (
                ussdNotifications.map((msg, i) => (
                  <motion.div 
                    initial={{ x: 20, opacity: 0 }} 
                    animate={{ x: 0, opacity: 1 }} 
                    key={i} 
                    className="bg-slate-800 p-3 rounded-2xl rounded-tr-none text-white text-xs self-end max-w-[90%]"
                  >
                     {msg}
                     <div className="text-[8px] text-slate-500 mt-1">{format(new Date(), 'HH:mm')}</div>
                  </motion.div>
                ))
             )}
          </div>
          <div className="p-3 bg-slate-800">
             <div className="flex gap-2">
                <input className="flex-1 bg-slate-700 border-none rounded-lg text-xs text-white p-2 outline-none" placeholder="*347#..." />
                <button className="bg-emerald-600 text-white p-2 rounded-lg" onClick={() => toast("USSD code dialed")}>Dial</button>
             </div>
          </div>
       </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen font-sans text-slate-900 bg-white">
      <Toaster position="top-right" richColors />
      
      {/* Navigation */}
      {view !== 'onboarding' && (
        <nav className={`fixed w-full z-40 transition-all duration-300 ${view === 'landing' ? 'bg-transparent text-white' : 'bg-white/80 backdrop-blur-lg border-b border-slate-100'}`}>
          <div className="container mx-auto px-6 h-20 flex items-center justify-between">
            <div 
              className="flex items-center gap-2 font-bold text-2xl cursor-pointer" 
              onClick={() => setView('landing')}
            >
              <div className={`w-8 h-8 rounded flex items-center justify-center ${view === 'landing' ? 'bg-white text-emerald-600' : 'bg-emerald-600 text-white'}`}>F</div>
              <span className={view === 'landing' ? 'text-white' : 'text-slate-900'}>FARMAX</span>
            </div>

            {view === 'landing' ? (
               <div className="hidden md:flex items-center gap-8">
                  {['About', 'Services', 'Roadmap', 'Contact'].map(link => (
                    <a key={link} href={`#${link.toLowerCase()}`} className="font-medium hover:text-emerald-400 transition-colors">{link}</a>
                  ))}
                  <Button onClick={() => setView('onboarding')} variant="primary">Login / Register</Button>
               </div>
            ) : (
               <div className="flex items-center gap-4">
                  <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold">
                    <CheckCircle2 className="w-3 h-3" /> VERIFIED MEMBER
                  </div>
                  <button onClick={() => setIsMenuOpen(true)} className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                    <Menu className="w-6 h-6" />
                  </button>
               </div>
            )}
          </div>
        </nav>
      )}

      {/* Main Content */}
      <AnimatePresence mode="wait">
        {view === 'landing' && <motion.div key="landing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><LandingPage /></motion.div>}
        {view === 'onboarding' && <motion.div key="onboarding" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><OnboardingFlow /></motion.div>}
        {view !== 'landing' && view !== 'onboarding' && (
          <div className="flex">
            {isMenuOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsMenuOpen(false)} />}
            <Sidebar />
            <motion.div 
              key={view} 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              className="w-full pt-20"
            >
              {view === 'dashboard' && <DashboardView />}
              {view === 'prices' && <PriceTrackerView />}
              {view === 'marketplace' && <MarketplaceView />}
              {view === 'loans' && <LoanPortalView />}
              {view === 'incidents' && <IncidentLogView />}
              {view === 'admin' && <AdminPanel />}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Simulator (Only visible in dashboard-related views) */}
      {view !== 'landing' && view !== 'onboarding' && <UssdSimulator />}
    </div>
  );
}
