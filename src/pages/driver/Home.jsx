import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../api/axios';
import { Car, Bell, MapPin, X, Check, Navigation, Power, DollarSign, Star, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import MapComponent from '../../components/MapComponent';
import { toast } from 'sonner';

const DriverDashboard = () => {
  const { user } = useAuth();
  const socket = useSocket();
  const [isOnline, setIsOnline] = useState(false);
  const [incomingRide, setIncomingRide] = useState(null);
  const [activeRide, setActiveRide] = useState(null);
  const [location, setLocation] = useState({ lat: 28.6139, lng: 77.2090 });

  // Update map markers based on state
  const getMarkers = () => {
    const markers = [
      {
        lat: location.lat,
        lng: location.lng,
        type: 'driver',
        label: 'You'
      }
    ];

    if (activeRide) {
      markers.push({
        lat: parseFloat(activeRide.source.latitude),
        lng: parseFloat(activeRide.source.longitude),
        type: 'passenger',
        label: 'Pickup Location'
      });
      markers.push({
        lat: parseFloat(activeRide.destination.latitude),
        lng: parseFloat(activeRide.destination.longitude),
        type: 'destination',
        label: 'Destination'
      });
    } else if (incomingRide) {
      markers.push({
        lat: parseFloat(incomingRide.source.latitude),
        lng: parseFloat(incomingRide.source.longitude),
        type: 'passenger',
        label: 'Request Location'
      });
    }
    return markers;
  };

  useEffect(() => {
    if (socket && isOnline) {
      socket.on('newBooking', (booking) => {
        setIncomingRide(booking);
        toast.info('New Ride Request!', {
          description: `Fare: ₹${Math.round(booking.fare)}`,
          duration: 10000,
        });

        // Play Notification Sound
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
        audio.play().catch(e => console.log("Audio play blocked by browser. Driver needs to interact with page first."));

        // Vibration if supported
        if ("vibrate" in navigator) {
          navigator.vibrate([200, 100, 200]);
        }
      });

      socket.on('removeBooking', (data) => {
        if (incomingRide?.bookingId === data.bookingId) {
          setIncomingRide(null);
          toast.error('Ride request expired or taken by another driver');
        }
      });

      return () => {
        socket.off('newBooking');
        socket.off('removeBooking');
      };
    }
  }, [socket, isOnline, incomingRide]);

  // Handle Location Updates
  useEffect(() => {
    let interval;
    if (isOnline) {
      interval = setInterval(async () => {
        // Move slightly to simulate driving (only if not in active ride for simplicity, or slow movement)
        const moveScale = activeRide ? 0.0001 : 0.0005;
        const dummyLat = (Math.random() - 0.5) * moveScale + location.lat;
        const dummyLng = (Math.random() - 0.5) * moveScale + location.lng;

        const newPos = { lat: dummyLat, lng: dummyLng };
        setLocation(newPos);

        try {
          // Emit to backend via HTTP (as per current controller)
          await api.post('/drivers/location', {
            latitude: dummyLat,
            longitude: dummyLng
          });

          // Also emit via socket if needed by other components
          if (socket) {
            socket.emit('update-location-driver', {
              latitude: dummyLat,
              longitude: dummyLng
            });
          }
        } catch (error) {
          console.error('Location sync failed');
        }
      }, 10000);
    }
    return () => clearInterval(interval);
  }, [isOnline, location, activeRide, socket]);

  const handleAcceptRide = async () => {
    try {
      const { data } = await api.post('/bookings/confirm', { bookingId: incomingRide.bookingId });
      setActiveRide(data.data);
      setIncomingRide(null);
      toast.success('Ride Accepted! Navigate to pickup.');
    } catch (error) {
      toast.error('Ride is no longer available');
      setIncomingRide(null);
    }
  };

  const handleToggleOnline = () => {
    const newState = !isOnline;
    setIsOnline(newState);
    if (newState) {
      toast.success('You are now Online');
    } else {
      toast.warning('You are now Offline');
    }
  };

  return (
    <div className="pt-16 h-screen flex flex-col lg:flex-row overflow-hidden bg-white">
      {/* Sidebar - Driver Controls */}
      <div className="w-full lg:w-96 flex-shrink-0 flex flex-col bg-white border-r border-neutral-100 shadow-2xl z-20">
        <div className="p-6 border-b border-neutral-50">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black tracking-tighter">DRIVER HUB</h2>
            <button
              onClick={handleToggleOnline}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-bold transition-all transform active:scale-95 ${isOnline
                  ? 'bg-uber-green text-white shadow-lg shadow-green-100'
                  : 'bg-neutral-100 text-neutral-400'
                }`}
            >
              <Power size={18} />
              {isOnline ? 'ONLINE' : 'OFFLINE'}
            </button>
          </div>


        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeRide ? (
            <div className="space-y-4">
              <div className="p-6 bg-uber-black text-white rounded-3xl shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <span className="text-[10px] font-bold bg-uber-green/20 text-uber-green px-2 py-1 rounded uppercase tracking-wider mb-2 inline-block">Current Trip</span>
                      <h3 className="text-xl font-bold">Pick up Passenger</h3>
                    </div>
                    <div className="p-2 bg-white/10 rounded-full">
                      <Navigation size={20} className="text-uber-green" />
                    </div>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div className="flex gap-3">
                      <div className="flex flex-col items-center py-1">
                        <div className="w-2.5 h-2.5 rounded-full border-2 border-white"></div>
                        <div className="w-0.5 flex-1 bg-white/20 my-1"></div>
                        <div className="w-2.5 h-2.5 bg-uber-green rounded-full"></div>
                      </div>
                      <div className="space-y-6 flex-1">
                        <p className="text-xs font-medium text-neutral-300">Lat: {activeRide.source.latitude}, Lng: {activeRide.source.longitude}</p>
                        <p className="text-xs font-medium text-white">Lat: {activeRide.destination.latitude}, Lng: {activeRide.destination.longitude}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/10">
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-neutral-400" />
                      <span className="text-sm font-bold">Far: ₹{Math.round(activeRide.fare)}</span>
                    </div>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-32 h-32 bg-uber-green/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
              </div>

              <button
                onClick={() => { setActiveRide(null); toast.success('Ride Completed!'); }}
                className="w-full bg-uber-green text-white py-5 rounded-2xl font-bold text-lg hover:bg-green-600 transition-colors shadow-lg shadow-green-100"
              >
                Complete Ride
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="p-10 border-2 border-dashed border-neutral-100 rounded-[40px] text-center bg-uber-gray-50 flex flex-col items-center">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-all duration-1000 ${isOnline ? 'bg-uber-green/10' : 'bg-neutral-100'}`}>
                  <div className={`w-4 h-4 rounded-full ${isOnline ? 'bg-uber-green animate-ping' : 'bg-neutral-300'}`}></div>
                </div>
                <h3 className="text-xl font-bold mb-2">{isOnline ? 'Searching for trips' : 'Currently Offline'}</h3>
                <p className="text-neutral-400 text-sm leading-relaxed px-4">
                  {isOnline
                    ? 'We will notify you when someone nearby requests a ride.'
                    : 'Go online to start receiving ride requests in your area.'}
                </p>
              </div>


            </div>
          )}
        </div>
      </div>

      {/* Main Map Area */}
      <div className="flex-1 relative bg-neutral-100">
        <MapComponent
          center={[location.lat, location.lng]}
          zoom={15}
          markers={getMarkers()}
        />

        {/* Map Overlay Blur (Offline) */}
        {!isOnline && (
          <div className="absolute inset-0 bg-white/40 backdrop-blur-md z-[2000] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white/90 p-8 rounded-[40px] shadow-2xl text-center max-w-sm border border-white/50"
            >
              <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Power size={32} className="text-neutral-400" />
              </div>
              <h4 className="text-2xl font-black mb-2 italic">WAITING TO CONNECT</h4>
              <p className="text-neutral-500 text-sm mb-6">You must be online to see live requests and current location status.</p>
              <button
                onClick={handleToggleOnline}
                className="w-full bg-uber-black text-white py-4 rounded-2xl font-bold shadow-xl active:scale-95 transition-transform"
              >
                Connect Now
              </button>
            </motion.div>
          </div>
        )}

        {/* Floating Notification for new request */}
        <AnimatePresence>
          {incomingRide && (
            <motion.div
              initial={{ y: 200, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 200, opacity: 0 }}
              className="absolute bottom-10 left-10 right-10 lg:left-1/2 lg:-translate-x-1/2 lg:w-[450px] bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] rounded-[32px] p-8 z-[2001] border border-neutral-100"
            >
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-uber-green/10 rounded-full text-uber-green">
                    <Bell size={24} className="animate-bounce" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black text-uber-blue uppercase tracking-[0.2em] block mb-1">New Request</span>
                    <h4 className="text-3xl font-black">₹{Math.round(incomingRide.fare)}</h4>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-neutral-400 mb-1 italic">EST. DISTANCE</p>
                  <p className="text-xl font-black">2.4 km</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => { setIncomingRide(null); toast.error('Request Declined'); }}
                  className="py-5 bg-neutral-100 text-neutral-600 font-black rounded-2xl flex items-center justify-center gap-2 hover:bg-neutral-200 transition-all border border-neutral-200/50"
                >
                  <X size={20} /> DECLINE
                </button>
                <button
                  onClick={handleAcceptRide}
                  className="py-5 bg-uber-black text-white font-black rounded-2xl flex items-center justify-center gap-2 hover:bg-neutral-800 transition-all shadow-xl shadow-black/20"
                >
                  <Check size={20} /> ACCEPT
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default DriverDashboard;
