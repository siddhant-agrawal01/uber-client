import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ArrowRight, User as UserIcon, Car } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'passenger'
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    const result = await register(
      formData.name, 
      formData.email, 
      formData.password, 
      formData.role
    );
    if (result.success) {
      navigate('/login');
    } else {
      setError(result.message);
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-6 py-12 bg-white">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-medium mb-8 flex items-center gap-3">
          Join the platform
        </h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-4 mb-6">
            <button
              type="button"
              onClick={() => setFormData({...formData, role: 'passenger'})}
              className={`flex-1 p-4 border-2 flex flex-col items-center gap-2 transition-all ${
                formData.role === 'passenger' ? 'border-uber-black bg-uber-gray-50' : 'border-uber-gray-100 hover:border-uber-gray-100'
              }`}
            >
              <UserIcon size={24} />
              <span className="text-sm font-medium">Passenger</span>
            </button>
            <button
              type="button"
              onClick={() => setFormData({...formData, role: 'driver'})}
              className={`flex-1 p-4 border-2 flex flex-col items-center gap-2 transition-all ${
                formData.role === 'driver' ? 'border-uber-black bg-uber-gray-50' : 'border-uber-gray-100 hover:border-uber-gray-100'
              }`}
            >
              <Car size={24} />
              <span className="text-sm font-medium">Driver</span>
            </button>
          </div>

          <div>
            <input
              type="text"
              placeholder="Full Name"
              className="uber-input"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>
          <div>
            <input
              type="email"
              placeholder="Email"
              className="uber-input"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Create password"
              className="uber-input"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
            />
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button 
            type="submit" 
            disabled={isLoading}
            className="uber-btn-black flex items-center justify-between group mt-6"
          >
            {isLoading ? 'Creating account...' : 'Sign up'}
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <p className="mt-8 text-neutral-500">
          Already have an account?{' '}
          <Link to="/login" className="text-uber-blue hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
