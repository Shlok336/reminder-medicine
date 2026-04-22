import React, { useState, useEffect } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  Bell,
  Shield,
  CheckCircle,
  AlertCircle,
  Clock,
  Activity,
  CalendarCheck,
  Pill,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SignUpPageProps {
  onNavigateToLogin: () => void;
}

const particles = Array.from({ length: 50 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 4 + 1,
  speed: Math.random() * 4 + 2,
  opacity: Math.random() * 0.4 + 0.1,
  delay: Math.random() * 10,
  hue: Math.random() * 30 + 200,
}));

const features = [
  { icon: <Bell className="w-5 h-5" />, text: 'Dose Reminders', color: 'from-blue-400 to-cyan-400' },
  { icon: <Activity className="w-5 h-5" />, text: 'Adherence Tracking', color: 'from-emerald-400 to-teal-400' },
  { icon: <CalendarCheck className="w-5 h-5" />, text: 'Medication Calendar', color: 'from-sky-400 to-blue-400' },
  { icon: <Pill className="w-5 h-5" />, text: 'Refill Alerts', color: 'from-cyan-400 to-teal-400' },
];

const SignUpPage: React.FC<SignUpPageProps> = ({ onNavigateToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const { signUp } = useAuth();

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!name.trim()) {
      setError('Please enter your full name');
      setLoading(false);
      return;
    }
    if (!email.trim()) {
      setError('Please enter your email address');
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      const { error: authError } = await signUp(email.trim(), password, name.trim());
      if (authError) {
        setError(authError.message);
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-sky-50 to-cyan-50 pointer-events-none">
        <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-gradient-to-r from-blue-200/30 via-sky-200/25 to-cyan-200/20 rounded-full blur-3xl opacity-70 animate-pulse pointer-events-none" />
        <div
          className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-gradient-to-r from-cyan-200/25 via-sky-200/20 to-blue-200/15 rounded-full blur-3xl opacity-60 animate-pulse pointer-events-none"
          style={{ animationDelay: '2s' }}
        />

        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute rounded-full auth-particle pointer-events-none"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              opacity: particle.opacity,
              animationDelay: `${particle.delay}s`,
              animationDuration: `${particle.speed + 10}s`,
              background: `hsla(${particle.hue}, 60%, 65%, 0.35)`,
              boxShadow: `0 0 ${particle.size * 3}px hsla(${particle.hue}, 60%, 65%, 0.2)`,
            }}
          />
        ))}

        <div
          className="absolute w-[400px] h-[400px] bg-gradient-to-r from-white/15 via-sky-100/10 to-transparent rounded-full blur-3xl transition-all duration-1000 ease-out pointer-events-none"
          style={{
            left: `${(mousePosition.x / window.innerWidth) * 100}%`,
            top: `${(mousePosition.y / window.innerHeight) * 100}%`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      </div>

      <div className="relative z-10 min-h-screen flex">
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-center p-12 relative">
          <div className="mb-12">
            <div className="flex items-center mb-10">
              <div className="relative group">
                <div className="absolute -inset-2 bg-gradient-to-r from-blue-400/40 to-cyan-400/35 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-all duration-700 pointer-events-none" />
                <div className="relative bg-white/50 backdrop-blur-xl border border-white/40 rounded-3xl p-6 shadow-2xl group-hover:scale-110 transition-all duration-500">
                  <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-white/10 rounded-3xl pointer-events-none" />
                  <div className="relative bg-gradient-to-br from-blue-500 via-sky-500 to-cyan-500 p-3 rounded-2xl shadow-xl">
                    <Bell className="w-10 h-10 text-white" />
                  </div>
                </div>
              </div>
              <div className="ml-8">
                <h1 className="text-4xl font-bold text-gray-900 mb-2">MedTracker</h1>
                <p className="text-blue-600 text-base font-semibold">Stay on Schedule</p>
              </div>
            </div>

            <h2 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
              Start Your
              <span className="bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-600 bg-clip-text text-transparent"> Journey</span>
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed max-w-2xl">
              Create your account and take control of your medication schedule with smart reminders and detailed tracking.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="group cursor-pointer relative">
                <div className="absolute inset-0 bg-white/30 backdrop-blur-md rounded-3xl border border-white/30 group-hover:bg-white/40 group-hover:border-white/40 transition-all duration-300 shadow-xl" />
                <div className="relative flex items-center p-6 z-10">
                  <div className={`bg-gradient-to-r ${feature.color} p-3 rounded-2xl group-hover:scale-110 transition-all duration-300 shadow-xl`}>
                    <div className="text-white">{feature.icon}</div>
                  </div>
                  <span className="ml-4 text-gray-700 group-hover:text-gray-900 transition-colors text-base font-semibold">
                    {feature.text}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="absolute top-32 right-24 auth-float opacity-50">
            <div className="bg-white/30 backdrop-blur-md rounded-full p-2 border border-white/20 shadow-lg">
              <Clock className="w-5 h-5 text-blue-500" />
            </div>
          </div>
        </div>

        <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
          <div className="w-full max-w-sm">
            <div className="relative group">
              <div className="absolute -inset-4 bg-gradient-to-r from-blue-400/25 via-sky-400/20 to-cyan-400/25 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-all duration-700 pointer-events-none" />

              <div className="relative bg-white/70 backdrop-blur-xl rounded-3xl p-6 sm:p-7 lg:p-8 border border-white/50 auth-shadow-3xl">
                <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-white/10 rounded-3xl pointer-events-none" />

                <div className="relative z-10">
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-6 shadow-2xl bg-gradient-to-r from-blue-500 via-sky-500 to-cyan-500">
                      <User className="w-9 h-9 text-white relative z-10" />
                    </div>
                    <h3 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h3>
                    <p className="text-gray-600 text-base">Join MedTracker and stay on schedule</p>
                  </div>

                  {error && (
                    <div className="mb-6 relative">
                      <div className="absolute inset-0 bg-red-50/90 backdrop-blur-md rounded-2xl border border-red-200/60" />
                      <div className="relative p-4 auth-shake">
                        <div className="flex items-center">
                          <AlertCircle className="w-5 h-5 text-red-500 mr-3 flex-shrink-0" />
                          <p className="text-red-700 font-semibold text-sm">{error}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="relative group">
                      <label className="block text-xs font-bold text-gray-700 mb-2">Full Name</label>
                      <div className="relative">
                        <div className="absolute inset-0 bg-white/50 backdrop-blur-md rounded-2xl border border-white/40 group-focus-within:border-blue-400/60 group-focus-within:bg-white/60 transition-all duration-300" />
                        <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors duration-300 z-10" size={20} />
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="relative z-10 w-full pl-14 pr-4 py-3 bg-transparent text-gray-900 placeholder-gray-500 focus:outline-none text-base font-medium"
                          placeholder="Enter your full name"
                          required
                          disabled={loading}
                        />
                      </div>
                    </div>

                    <div className="relative group">
                      <label className="block text-xs font-bold text-gray-700 mb-2">Email Address</label>
                      <div className="relative">
                        <div className="absolute inset-0 bg-white/50 backdrop-blur-md rounded-2xl border border-white/40 group-focus-within:border-blue-400/60 group-focus-within:bg-white/60 transition-all duration-300" />
                        <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors duration-300 z-10" size={20} />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="relative z-10 w-full pl-14 pr-4 py-3 bg-transparent text-gray-900 placeholder-gray-500 focus:outline-none text-base font-medium"
                          placeholder="Enter your email"
                          required
                          disabled={loading}
                        />
                      </div>
                    </div>

                    <div className="relative group">
                      <label className="block text-xs font-bold text-gray-700 mb-2">Password</label>
                      <div className="relative">
                        <div className="absolute inset-0 bg-white/50 backdrop-blur-md rounded-2xl border border-white/40 group-focus-within:border-blue-400/60 group-focus-within:bg-white/60 transition-all duration-300" />
                        <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors duration-300 z-10" size={20} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="relative z-10 w-full pl-14 pr-14 py-3 bg-transparent text-gray-900 placeholder-gray-500 focus:outline-none text-base font-medium"
                          placeholder="Create a strong password"
                          required
                          minLength={6}
                          disabled={loading}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-300 z-10"
                          disabled={loading}
                        >
                          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="relative w-full group overflow-hidden mt-8 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="absolute inset-0 rounded-2xl transition-all duration-500 bg-gradient-to-r from-blue-500 via-sky-500 to-cyan-500" />
                      <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-white/10 rounded-2xl" />
                      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-600" />
                      <div className="relative px-6 py-2.5 flex items-center justify-center text-white font-bold text-base sm:text-lg z-10">
                        {loading ? (
                          <div className="flex items-center">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3" />
                            Creating Account...
                          </div>
                        ) : (
                          <div className="flex items-center">
                            CREATE ACCOUNT
                            <ArrowRight className="ml-3 group-hover:translate-x-1 transition-transform duration-300" size={20} />
                          </div>
                        )}
                      </div>
                    </button>

                    <div className="text-center pt-4">
                      <p className="text-gray-600 font-semibold text-sm">
                        Already have an account?{' '}
                        <button
                          type="button"
                          onClick={onNavigateToLogin}
                          className="text-blue-600 hover:text-blue-700 transition-colors duration-300"
                        >
                          Sign in
                        </button>
                      </p>
                    </div>
                  </form>

                  <div className="mt-6 space-y-3">
                    <div className="flex items-center text-xs text-gray-600">
                      <CheckCircle className="w-4 h-4 mr-3 text-blue-500 flex-shrink-0" />
                      <span className="font-medium">Sync your medications securely across devices</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <CheckCircle className="w-4 h-4 mr-3 text-blue-500 flex-shrink-0" />
                      <span className="font-medium">Never miss a dose with smart reminders</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <Shield className="w-4 h-4 mr-3 text-blue-500 flex-shrink-0" />
                      <span className="font-medium">Your health data stays private and encrypted</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <CheckCircle className="w-4 h-4 mr-3 text-blue-500 flex-shrink-0" />
                      <span className="font-medium">Track adherence and view detailed reports</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center mt-6">
              <p className="text-gray-500 text-xs">
                By creating an account, you agree to our{' '}
                <a href="#" className="text-blue-600 hover:text-blue-700 transition-colors font-semibold">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#" className="text-blue-600 hover:text-blue-700 transition-colors font-semibold">
                  Privacy Policy
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
