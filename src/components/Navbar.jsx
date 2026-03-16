import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, User, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-uber-black text-white flex items-center justify-between px-6 z-50">
      <div className="flex items-center gap-8">
        <Link to="/" className="text-2xl font-bold tracking-tighter">
          Uber
        </Link>
        {user && (
          <div className="hidden md:flex gap-6 text-sm font-medium">
            <Link to="/" className="hover:text-uber-gray-100 transition-colors">Ride</Link>
            <Link to="/history" className="hover:text-uber-gray-100 transition-colors">Activity</Link>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 bg-zinc-900 px-2 py-1">
              {user.role}
            </span>
            <button 
              onClick={handleLogout}
              className="p-2 hover:bg-zinc-800 rounded-full transition-colors"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        ) : (
          <div className="flex gap-4">
            <Link to="/login" className="text-sm font-medium hover:bg-zinc-800 px-4 py-2 rounded-full transition-colors">Log in</Link>
            <Link to="/register" className="text-sm font-medium bg-white text-black px-4 py-2 rounded-full transition-colors">Sign up</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
