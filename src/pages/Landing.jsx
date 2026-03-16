import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ArrowRight, MapPin, Navigation, Clock, Shield, Laptop, 
  Smartphone, ChevronRight, Menu, X, Facebook, Twitter, 
  Instagram, Youtube, Linkedin, User as UserIcon, Car, Lock, Mail, Eye, EyeOff,
  DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

const Landing = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'
  const [role, setRole] = useState('passenger');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Auth Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const toggleSidebar = (mode = 'login') => {
    setAuthMode(mode);
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      if (authMode === 'login') {
        const result = await login(email, password);
        if (result.success) {
          toast.success('Logged in successfully');
          setIsSidebarOpen(false);
          navigate('/');
        } else {
          toast.error(result.message);
        }
      } else {
        const result = await register(name, email, password, role);
        if (result.success) {
          toast.success('Account created! Please log in.');
          setAuthMode('login');
        } else {
          toast.error(result.message);
        }
      }
    } catch (err) {
      toast.error('Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const stats = [
    { label: 'Cities', value: '10,000+' },
    { label: 'Active Drivers', value: '1M+' },
    { label: 'Monthly Trips', value: '50M+' },
  ];

  const suggestions = [
    {
      title: 'Ride',
      description: 'Go anywhere with Uber. Request a ride, hop in, and go.',
      image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=800&auto=format&fit=crop',
      action: () => toggleSidebar('signup')
    },
    {
      title: 'Drive',
      description: 'Drive when you want, and make what you need.',
      image: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?q=80&w=800&auto=format&fit=crop',
      action: () => { setRole('driver'); toggleSidebar('signup'); }
    },
    {
        title: 'Rent',
        description: 'Rent your car with Uber and start earning immediately.',
        image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=800&auto=format&fit=crop',
        action: () => {}
    }
  ];

  return (
    <div className="min-h-screen bg-white font-uber-move overflow-x-hidden pt-16">
      {/* Sidebar with Auth Forms */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 z-[100] backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 h-full w-full max-w-lg bg-white z-[101] shadow-2xl overflow-y-auto"
            >
              <div className="p-8 lg:p-12 h-full flex flex-col">
                <div className="flex justify-between items-center mb-12">
                    <span className="text-3xl font-black tracking-tighter italic">UBER</span>
                    <button 
                        onClick={() => setIsSidebarOpen(false)} 
                        className="p-3 hover:bg-neutral-100 rounded-full transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
                    <h2 className="text-4xl font-bold mb-2">
                        {authMode === 'login' ? 'Welcome back' : 'Create an account'}
                    </h2>
                    <p className="text-neutral-500 mb-8 font-medium">
                        {authMode === 'login' 
                            ? 'Log in to access your dashboard and history.' 
                            : 'Join the platform as a passenger or driver today.'}
                    </p>

                    <form onSubmit={handleAuthSubmit} className="space-y-4">
                        {authMode === 'signup' && (
                            <div className="space-y-4 mb-6">
                                <label className="text-xs font-black uppercase tracking-widest text-neutral-400">Select Role</label>
                                <div className="flex gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setRole('passenger')}
                                        className={`flex-1 py-4 border-2 flex flex-col items-center gap-2 transition-all rounded-2xl ${
                                            role === 'passenger' ? 'border-black bg-neutral-50' : 'border-neutral-100 text-neutral-400 hover:border-neutral-200'
                                        }`}
                                    >
                                        <UserIcon size={24} />
                                        <span className="text-xs font-bold uppercase tracking-widest">Passenger</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setRole('driver')}
                                        className={`flex-1 py-4 border-2 flex flex-col items-center gap-2 transition-all rounded-2xl ${
                                            role === 'driver' ? 'border-black bg-neutral-50' : 'border-neutral-100 text-neutral-400 hover:border-neutral-200'
                                        }`}
                                    >
                                        <Car size={24} />
                                        <span className="text-xs font-bold uppercase tracking-widest">Driver</span>
                                    </button>
                                </div>
                            </div>
                        )}

                        {authMode === 'signup' && (
                            <div className="relative group">
                                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Full Name"
                                    className="w-full pl-12 pr-4 py-4 bg-neutral-100 border-none rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>
                        )}

                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                            <input
                                type="email"
                                placeholder="Email address"
                                className="w-full pl-12 pr-4 py-4 bg-neutral-100 border-none rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Password"
                                className="w-full pl-12 pr-12 py-4 bg-neutral-100 border-none rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-medium"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black transition-colors"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-black text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-neutral-800 transition-all active:scale-95 disabled:bg-neutral-300 mt-6 shadow-xl shadow-neutral-200"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    {authMode === 'login' ? 'Log In' : 'Sign Up'}
                                    <ArrowRight size={20} />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="text-center mt-8 text-neutral-500 font-medium">
                        {authMode === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
                        <button
                            onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                            className="text-black font-bold hover:underline"
                        >
                            {authMode === 'login' ? 'Sign up' : 'Log in'}
                        </button>
                    </p>
                </div>

                <div className="mt-auto pt-10 border-t border-neutral-100 text-center">
                    <p className="text-xs text-neutral-400 italic">
                        By continuing, you agree to the Uber Clone Terms of Service and Privacy Policy.
                    </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Landing Navbar */}
      <nav className="fixed top-0 left-0 right-0 h-16 bg-white text-black flex items-center justify-between px-6 lg:px-20 z-40 border-b border-neutral-100 shadow-sm">
        <div className="flex items-center gap-10">
          <Link to="/" className="text-2xl font-bold tracking-tighter italic">Uber</Link>
          <div className="hidden lg:flex gap-8 text-sm font-black uppercase tracking-widest">
             <Link to="#" className="hover:text-neutral-500 transition-colors">Ride</Link>
             <Link to="#" className="hover:text-neutral-500 transition-colors">Drive</Link>
             <Link to="#" className="hover:text-neutral-500 transition-colors">Business</Link>
             <Link to="#" className="hover:text-neutral-400 transition-colors">About</Link>
          </div>
        </div>
        <div className="flex items-center gap-3">
           <button 
             onClick={() => toggleSidebar('login')}
             className="hidden md:block text-sm font-bold px-5 py-2 hover:bg-neutral-100 rounded-full transition-all"
           >
             Log in
           </button>
           <button 
             onClick={() => toggleSidebar('signup')}
             className="bg-black text-white text-sm font-bold px-6 py-2.5 rounded-full hover:bg-neutral-800 transition-all shadow-lg shadow-neutral-100"
           >
             Sign up
           </button>
           <button onClick={() => toggleSidebar('login')} className="md:hidden p-2 hover:bg-neutral-100 rounded-full">
              <Menu size={24} />
           </button>
        </div>
      </nav>

      {/* Main Content Areas */}
      <main>
        {/* Hero Section */}
        <section className="px-6 lg:px-20 py-12 lg:py-20 max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center min-h-[calc(100vh-64px)]">
            <div className="animate-in fade-in slide-in-from-left duration-1000">
                <div className="flex items-center gap-2 mb-6 text-sm font-bold">
                    <MapPin size={16} /> Jabalpur, IN <button className="underline decoration-neutral-300">Change city</button>
                </div>
                <h1 className="text-5xl lg:text-7xl font-black mb-10 leading-[1.05] tracking-tight text-uber-black">
                    Go anywhere with Uber
                </h1>
                
                <div className="bg-white rounded-none p-0 mb-12 max-w-md shadow-none overflow-visible">
                    <div className="mb-6">
                        <button className="flex items-center gap-2 px-6 py-3 bg-neutral-100 rounded-full font-bold text-sm hover:bg-neutral-200 transition-colors">
                            <Clock size={16} /> Pickup now <ChevronRight size={16} className="rotate-90" />
                        </button>
                    </div>

                    <div className="space-y-1 relative mb-6">
                        {/* Vertical line connecting pickup and dropoff */}
                        <div className="absolute left-[23px] top-[30px] bottom-[30px] w-0.5 bg-neutral-200 z-0"></div>
                        
                        <div className="relative group z-10">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center justify-center">
                                <div className="w-2 h-2 rounded-full border-2 border-black bg-white"></div>
                            </div>
                            <input 
                                type="text" 
                                placeholder="Pickup location" 
                                className="w-full pl-12 pr-12 py-4 bg-neutral-100 border-none rounded-xl focus:ring-0 transition-all text-base font-medium placeholder:text-neutral-500"
                            />
                            <Navigation className="absolute right-4 top-1/2 -translate-y-1/2 text-black cursor-pointer" size={20} />
                        </div>
                        
                        <div className="relative group z-10">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center justify-center">
                                <div className="w-2.5 h-2.5 bg-black"></div>
                            </div>
                            <input 
                                type="text" 
                                placeholder="Dropoff location" 
                                className="w-full pl-12 pr-4 py-4 bg-neutral-100 border-none rounded-xl focus:ring-0 transition-all text-base font-medium placeholder:text-neutral-500"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <button 
                            onClick={() => toggleSidebar('signup')}
                            className="bg-uber-black text-white px-10 py-4.5 rounded-xl font-bold text-base hover:bg-neutral-800 transition-all active:scale-95"
                        >
                            See prices
                        </button>
                        <button className="text-sm font-medium border-b border-neutral-200 pb-0.5 hover:border-black transition-all">
                            Log in to see your recent activity
                        </button>
                    </div>
                </div>
            </div>

            <div className="relative lg:block animate-in fade-in slide-in-from-right duration-1000 delay-200">
                <div className="relative rounded-2xl overflow-hidden group">
                    <img 
                        src="/assets/hero-illustration.png" 
                        alt="Uber Travel" 
                        className="w-full aspect-square object-cover"
                    />
                    
                    {/* Schedule Ahead Overlay */}
                    <div className="absolute bottom-6 left-6 right-6 p-6 bg-white/20 backdrop-blur-xl border border-white/20 rounded-[24px] flex items-center justify-between">
                        <p className="font-bold text-white text-lg">Ready to travel?</p>
                        <button className="bg-white text-black px-6 py-3 rounded-full font-bold text-sm tracking-tight shadow-lg">
                            Schedule ahead
                        </button>
                    </div>
                </div>
            </div>
        </section>

        {/* Suggestions Section */}
        <section className="bg-[#F6F6F6] py-28 px-6 lg:px-20">
            <div className="max-w-7xl mx-auto">
                <h2 className="text-5xl font-black mb-16 tracking-tight">Explore what you can do</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {suggestions.map((item, idx) => (
                        <div key={idx} className="bg-white rounded-[40px] p-5 shadow-sm hover:shadow-2xl transition-all group overflow-hidden border border-neutral-100 flex flex-col h-full cursor-pointer" onClick={item.action}>
                            <div className="aspect-[4/3] rounded-[32px] overflow-hidden mb-8">
                                <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                            </div>
                            <div className="px-3 pb-6 flex-1 flex flex-col">
                                <h3 className="text-2xl font-black mb-3">{item.title}</h3>
                                <p className="text-neutral-500 text-sm mb-8 leading-relaxed font-medium">{item.description}</p>
                                <div className="mt-auto inline-flex items-center gap-2 font-black text-xs uppercase tracking-widest group-hover:text-uber-blue transition-colors">
                                    Get Started <ChevronRight size={16} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        {/* Business Section */}
        <section className="px-6 lg:px-20 py-28 max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-24 items-center">
                <div className="order-2 lg:order-1 relative">
                    <div className="rounded-[40px] overflow-hidden shadow-2xl">
                        <img 
                            src="https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1200&auto=format&fit=crop" 
                            alt="Uber for Business" 
                            className="w-full h-auto"
                        />
                    </div>
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-uber-blue/5 rounded-full -z-10 blur-3xl"></div>
                </div>
                <div className="order-1 lg:order-2 space-y-10">
                    <h2 className="text-6xl font-black tracking-tighter leading-tight">Uber for Business</h2>
                    <p className="text-xl text-neutral-600 leading-relaxed font-medium">
                        Transform the way your company moves and feeds its people. Streamline travel and meals with our business-ready solutions.
                    </p>
                    <div className="space-y-6">
                        <div className="flex gap-6 items-start">
                            <div className="w-14 h-14 bg-neutral-100 rounded-2xl flex items-center justify-center flex-shrink-0 border border-neutral-200/50">
                                <Laptop size={28} className="text-black" />
                            </div>
                            <div>
                                <p className="font-black text-lg mb-1">Corporate Dashboard</p>
                                <p className="text-sm text-neutral-500 font-medium">Manage travel and meals from one centralized platform.</p>
                            </div>
                        </div>
                        <div className="flex gap-6 items-start">
                            <div className="w-14 h-14 bg-neutral-100 rounded-2xl flex items-center justify-center flex-shrink-0 border border-neutral-200/50">
                                <Lock size={28} className="text-black" />
                            </div>
                            <div>
                                <p className="font-black text-lg mb-1">Advanced Security</p>
                                <p className="text-sm text-neutral-500 font-medium">Enterprise-grade security and compliance features.</p>
                            </div>
                        </div>
                    </div>
                    <button 
                        onClick={() => toggleSidebar('signup')}
                        className="bg-black text-white px-10 py-5 rounded-2xl font-black text-lg hover:bg-neutral-800 transition-all flex items-center gap-4 w-fit shadow-2xl shadow-neutral-200"
                    >
                        Learn more <ArrowRight size={22} />
                    </button>
                </div>
            </div>
        </section>

        {/* App Promo Section */}
        <section className="bg-black text-white py-28 px-6 lg:px-20 relative overflow-hidden">
            <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center relative z-10">
                <div className="space-y-8">
                    <h2 className="text-6xl font-black tracking-tighter leading-tight italic">The Uber App is Coming Soon</h2>
                    <p className="text-xl text-neutral-400 font-medium leading-relaxed">
                        Download the app to get the full experience. Real-time tracking, seamless payments, and more.
                    </p>
                    <div className="flex flex-wrap gap-4">
                        <div className="bg-white/10 hover:bg-white/20 transition-colors cursor-pointer px-8 py-4 rounded-3xl border border-white/10 flex items-center gap-3">
                            <Smartphone size={24} />
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Available on</p>
                                <p className="text-lg font-black">App Store</p>
                            </div>
                        </div>
                        <div className="bg-white/10 hover:bg-white/20 transition-colors cursor-pointer px-8 py-4 rounded-3xl border border-white/10 flex items-center gap-3">
                            <Smartphone size={24} />
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Available on</p>
                                <p className="text-lg font-black">Google Play</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="relative">
                    <div className="w-full max-w-sm mx-auto p-4 bg-gradient-to-br from-neutral-800 to-black rounded-[60px] shadow-2xl border border-white/10 relative z-20 overflow-hidden transform lg:rotate-6 hover:rotate-0 transition-transform duration-1000">
                         <img src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=800&auto=format&fit=crop" alt="App interface" className="w-full h-auto rounded-[48px]" />
                    </div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-uber-blue/20 rounded-full blur-[120px] -z-10"></div>
                </div>
            </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-black text-white pt-28 pb-12 px-6 lg:px-20 border-t border-white/5">
         <div className="max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row justify-between gap-16 mb-24">
               <div className="space-y-8">
                  <h2 className="text-4xl font-black tracking-tighter italic">UBER</h2>
                  <p className="text-neutral-400 text-lg max-w-sm leading-relaxed font-medium">
                    Redefining how the world moves. More reliable, safer, and cleaner for everyone, everywhere.
                  </p>
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 cursor-pointer transition-colors"><Facebook size={18} /></div>
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 cursor-pointer transition-colors"><Twitter size={18} /></div>
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 cursor-pointer transition-colors"><Instagram size={18} /></div>
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 cursor-pointer transition-colors"><Youtube size={18} /></div>
                  </div>
               </div>
               <div className="grid grid-cols-2 md:grid-cols-3 gap-16 lg:gap-32">
                  <div>
                    <h4 className="font-black mb-8 text-xs uppercase tracking-[0.2em] text-neutral-500">Company</h4>
                    <ul className="space-y-5 text-sm font-bold">
                        <li><Link to="#" className="text-neutral-400 hover:text-white transition-colors">About us</Link></li>
                        <li><Link to="#" className="text-neutral-400 hover:text-white transition-colors">Offerings</Link></li>
                        <li><Link to="#" className="text-neutral-400 hover:text-white transition-colors">Newsroom</Link></li>
                        <li><Link to="#" className="text-neutral-400 hover:text-white transition-colors">Investors</Link></li>
                        <li><Link to="#" className="text-neutral-400 hover:text-white transition-colors">Blog</Link></li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-black mb-8 text-xs uppercase tracking-[0.2em] text-neutral-500">Travel</h4>
                    <ul className="space-y-5 text-sm font-bold">
                        <li><Link to="#" className="text-neutral-400 hover:text-white transition-colors">Ride</Link></li>
                        <li><Link to="#" className="text-neutral-400 hover:text-white transition-colors">Drive</Link></li>
                        <li><Link to="#" className="text-neutral-400 hover:text-white transition-colors">Deliver</Link></li>
                        <li><Link to="#" className="text-neutral-400 hover:text-white transition-colors">Eat</Link></li>
                        <li><Link to="#" className="text-neutral-400 hover:text-white transition-colors">Reserve</Link></li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-black mb-8 text-xs uppercase tracking-[0.2em] text-neutral-500">Legal</h4>
                    <ul className="space-y-5 text-sm font-bold">
                        <li><Link to="#" className="text-neutral-400 hover:text-white transition-colors">Safety</Link></li>
                        <li><Link to="#" className="text-neutral-400 hover:text-white transition-colors">Privacy</Link></li>
                        <li><Link to="#" className="text-neutral-400 hover:text-white transition-colors">Terms</Link></li>
                        <li><Link to="#" className="text-neutral-400 hover:text-white transition-colors">Accessibility</Link></li>
                    </ul>
                  </div>
               </div>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center pt-12 border-t border-white/10 gap-8">
               <div className="flex gap-10 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500">
                  <Link to="#" className="hover:text-white transition-colors underline decoration-white/20 underline-offset-4">Privacy Policy</Link>
                  <Link to="#" className="hover:text-white transition-colors underline decoration-white/20 underline-offset-4">Terms of use</Link>
               </div>
               <div className="text-[10px] text-zinc-600 font-bold uppercase tracking-[0.2em]">
                  &copy; {new Date().getFullYear()} Uber Technologies Inc. All rights reserved. Built with love for the Uber Clone.
               </div>
            </div>
         </div>
      </footer>
    </div>
  );
};



export default Landing;
