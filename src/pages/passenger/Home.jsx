import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../api/axios';
import { MapPin, Navigation, Search, CheckCircle2, X } from 'lucide-react';
import MapComponent from '../../components/MapComponent';
import { toast } from 'sonner';

const PassengerDashboard = () => {
  const { user } = useAuth();
  const socket = useSocket();
  const [source, setSource] = useState({ latitude: '28.6129', longitude: '77.2295' }); // Default to CP
  const [destination, setDestination] = useState({ latitude: '', longitude: '' });
  const [isSearching, setIsSearching] = useState(false);
  const [activeBooking, setActiveBooking] = useState(null);
  const [message, setMessage] = useState('');

  // Source/Destination Input state (string format for UI)
  const [sourceInput, setSourceInput] = useState('28.6129, 77.2295');
  const [destInput, setDestInput] = useState('');

  // Prepare markers for the map
  const mapMarkers = [];
  if (source.latitude && source.longitude) {
    mapMarkers.push({ 
        lat: parseFloat(source.latitude), 
        lng: parseFloat(source.longitude), 
        type: 'passenger', 
        label: 'Pickup' 
    });
  }
  if (destination.latitude && destination.longitude) {
    mapMarkers.push({ 
        lat: parseFloat(destination.latitude), 
        lng: parseFloat(destination.longitude), 
        type: 'destination', 
        label: 'Drop-off' 
    });
  }

  useEffect(() => {
    if (socket) {
      socket.on('rideconfirmed', (data) => {
        setIsSearching(false);
        setActiveBooking(prev => ({ ...prev, driverId: data.driverId, status: 'confirmed' }));
        toast.success('Driver found!', { description: 'Your driver is on the way.' });
        setMessage('Driver is on the way!');
      });

      return () => socket.off('rideconfirmed');
    }
  }, [socket]);

  const handleRequestRide = async (e) => {
    e.preventDefault();
    if (!destination.latitude || !destination.longitude) {
        toast.error('Please select a destination');
        return;
    }

    setIsSearching(true);
    setMessage('Finding nearby drivers...');
    
    try {
      const { data } = await api.post('/bookings', { source, destination });
      setActiveBooking(data.data);
      toast.info('Request sent', { description: 'Looking for nearby drivers...' });
    } catch (error) {
      const errMsg = error.response?.data || 'Failed to request ride';
      toast.error(errMsg);
      setIsSearching(false);
    }
  };

  const handleSuggestionClick = (lat, lng, name) => {
    setDestination({ latitude: lat, longitude: lng });
    setDestInput(`${lat}, ${lng}`);
    toast.success(`Selected destination: ${name}`);
  };

  return (
    <div className="pt-16 h-screen flex flex-col lg:flex-row overflow-hidden bg-white">
      {/* Sidebar - Ride Controls */}
      <div className="w-full lg:w-96 flex-shrink-0 flex flex-col bg-white border-r border-neutral-100 shadow-2xl z-10">
        <div className="p-6">
          <h2 className="text-3xl font-black mt-4 mb-8 tracking-tighter text-uber-black">REQUEST A RIDE</h2>
          
          {!activeBooking || activeBooking.status === 'canceled' ? (
            <form onSubmit={handleRequestRide} className="space-y-4">
              <div className="space-y-1">
                <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 group-focus-within:text-black">
                        <div className="w-1.5 h-1.5 rounded-full bg-black"></div>
                    </div>
                    <input
                        type="text"
                        placeholder="Pickup location (Lat, Lng)"
                        className="w-full pl-10 pr-4 py-4 bg-neutral-100 border-none rounded-xl focus:ring-2 focus:ring-black outline-none transition-all text-sm font-medium"
                        value={sourceInput}
                        onChange={(e) => {
                            setSourceInput(e.target.value);
                            const parts = e.target.value.split(',');
                            if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
                                setSource({ latitude: parts[0].trim(), longitude: parts[1].trim() });
                            }
                        }}
                        required
                    />
                </div>
                <div className="ml-4.5 w-0.5 h-4 bg-neutral-200"></div>
                <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 group-focus-within:text-black">
                        <div className="w-2.5 h-2.5 bg-black"></div>
                    </div>
                    <input
                        type="text"
                        placeholder="Where to? (Lat, Lng)"
                        className="w-full pl-10 pr-4 py-4 bg-neutral-100 border-none rounded-xl focus:ring-2 focus:ring-black outline-none transition-all text-sm font-medium"
                        value={destInput}
                        onChange={(e) => {
                            setDestInput(e.target.value);
                            const parts = e.target.value.split(',');
                            if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
                                setDestination({ latitude: parts[0].trim(), longitude: parts[1].trim() });
                            }
                        }}
                        required
                    />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSearching}
                className="w-full bg-uber-black text-white py-4 mt-6 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-neutral-800 transition-all active:scale-95 disabled:bg-neutral-300"
              >
                {isSearching ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                    Searching...
                  </>
                ) : (
                  'Request Uber'
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              <div className={`p-6 border-l-4 rounded-r-2xl shadow-sm ${activeBooking.status === 'confirmed' ? 'border-uber-green bg-green-50' : 'border-uber-black bg-neutral-100'}`}>
                <div className="flex items-center gap-3 mb-2">
                  {activeBooking.status === 'confirmed' ? (
                    <CheckCircle2 className="text-uber-green" size={24} />
                  ) : (
                    <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                  )}
                  <h3 className="font-black text-xl">{activeBooking.status === 'confirmed' ? 'RIDE CONFIRMED' : 'SEARCHING...'}</h3>
                </div>
                <p className="text-neutral-600 text-sm mb-4 leading-relaxed">{message}</p>
                
                <div className="space-y-3 pt-4 border-t border-black/5 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-500 font-medium">Estimated Fare</span>
                    <span className="font-black text-lg">₹{Math.round(activeBooking.fare)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-500 font-medium">Driver</span>
                    <span className="font-black">{activeBooking.driverId ? `ID: ${activeBooking.driverId.substring(0,8)}...` : 'Assigning...'}</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => { setActiveBooking(null); setIsSearching(false); toast('Request Cancelled'); }}
                className="w-full flex items-center justify-center gap-2 py-4 bg-neutral-100 text-neutral-500 font-bold rounded-2xl hover:bg-neutral-200 transition-all"
              >
                <X size={18} /> Cancel Request
              </button>
            </div>
          )}

          {/* Suggestions */}
          <div className="mt-12 space-y-6">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Popular Destinations</h3>
            <div className="space-y-2">
                <div 
                    onClick={() => handleSuggestionClick('28.5355', '77.3910', 'Noida')}
                    className="flex items-center gap-4 py-3 hover:bg-neutral-50 cursor-pointer transition-colors px-3 rounded-2xl group"
                >
                    <div className="p-2.5 bg-neutral-100 rounded-full group-hover:bg-uber-black group-hover:text-white transition-colors">
                        <MapPin size={18}/>
                    </div>
                    <div>
                        <p className="font-bold text-sm">Noida Sector 18</p>
                        <p className="text-[10px] text-neutral-400">Shopping Hub • 28.5355, 77.3910</p>
                    </div>
                </div>
                <div 
                    onClick={() => handleSuggestionClick('28.4595', '77.0266', 'Gurgaon')}
                    className="flex items-center gap-4 py-3 hover:bg-neutral-50 cursor-pointer transition-colors px-3 rounded-2xl group"
                >
                    <div className="p-2.5 bg-neutral-100 rounded-full group-hover:bg-uber-black group-hover:text-white transition-colors">
                        <Navigation size={18}/>
                    </div>
                    <div>
                        <p className="font-bold text-sm">Gurgaon CyberHub</p>
                        <p className="text-[10px] text-neutral-400">Corporate Park • 28.4595, 77.0266</p>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Map Area */}
      <div className="flex-1 relative bg-neutral-50">
        <MapComponent 
            center={[parseFloat(source.latitude) || 28.6139, parseFloat(source.longitude) || 77.2090]} 
            zoom={13} 
            markers={mapMarkers}
        />
        
        {/* Floating Controls */}
        <div className="absolute bottom-10 right-10 flex flex-col gap-3 z-30">
            <button 
                onClick={() => setSource({ latitude: '28.6129', longitude: '77.2295' })}
                className="p-5 bg-white shadow-2xl rounded-3xl hover:bg-neutral-50 transition-all transform active:scale-95 group"
            >
                <Navigation size={24} className="text-black group-hover:text-uber-blue transition-colors" />
            </button>
        </div>
      </div>
    </div>
  );
};

export default PassengerDashboard;
