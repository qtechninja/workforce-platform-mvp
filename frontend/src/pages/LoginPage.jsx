import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Input from '../components/ui/Input';
import { Select } from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card, { CardBody } from '../components/ui/Card';
import { LogIn, UserPlus } from 'lucide-react';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    email: '', password: '', name: '', role: 'user', organization: '', region: ''
  });
  const { login, register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const regionOptions = [
    { value: 'Northeast', label: 'Northeast' },
    { value: 'Southeast', label: 'Southeast' },
    { value: 'Midwest', label: 'Midwest' },
    { value: 'Southwest', label: 'Southwest' },
    { value: 'West Coast', label: 'West Coast' },
    { value: 'Pacific Northwest', label: 'Pacific Northwest' },
  ];

  const roleOptions = [
    { value: 'user', label: 'Job Seeker' },
    { value: 'employer', label: 'Employer' },
  ];

  const validate = () => {
    const errs = {};
    if (!form.email) errs.email = 'Email is required';
    if (!form.password) errs.password = 'Password is required';
    if (isRegister && !form.name) errs.name = 'Name is required';
    if (isRegister && form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      if (isRegister) {
        await register(form);
        addToast('Account created successfully!', 'success');
      } else {
        await login(form.email, form.password);
        addToast('Welcome back!', 'success');
      }
      navigate('/');
    } catch (err) {
      addToast(err.message, 'error');
      setErrors({ submit: err.message });
    } finally {
      setLoading(false);
    }
  };

  const update = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-lg">W</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isRegister ? 'Create an Account' : 'Welcome Back'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {isRegister ? 'Join the workforce platform' : 'Sign in to your account'}
          </p>
        </div>

        <Card>
          <CardBody>
            {!isRegister && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6">
                <p className="text-xs text-blue-700 font-medium mb-1">Demo Credentials</p>
                <p className="text-xs text-blue-600">Admin: admin@workforce.org / admin123</p>
                <p className="text-xs text-blue-600">Employer: m.torres@techvista.com / employer123</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <>
                  <Input
                    label="Full Name"
                    value={form.name}
                    onChange={update('name')}
                    error={errors.name}
                    placeholder="John Smith"
                    required
                  />
                  <Select
                    label="I am a..."
                    value={form.role}
                    onChange={update('role')}
                    options={roleOptions}
                  />
                  {form.role === 'employer' && (
                    <Input
                      label="Organization"
                      value={form.organization}
                      onChange={update('organization')}
                      placeholder="Company name"
                    />
                  )}
                  <Select
                    label="Region"
                    value={form.region}
                    onChange={update('region')}
                    options={regionOptions}
                    placeholder="Select region"
                  />
                </>
              )}
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={update('email')}
                error={errors.email}
                placeholder="you@example.com"
                required
              />
              <Input
                label="Password"
                type="password"
                value={form.password}
                onChange={update('password')}
                error={errors.password}
                placeholder="Enter password"
                required
              />

              {errors.submit && (
                <p className="text-sm text-red-600 text-center">{errors.submit}</p>
              )}

              <Button type="submit" loading={loading} className="w-full">
                {isRegister ? <><UserPlus className="w-4 h-4 mr-2" /> Create Account</> : <><LogIn className="w-4 h-4 mr-2" /> Sign In</>}
              </Button>
            </form>

            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => { setIsRegister(!isRegister); setErrors({}); }}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium transition-colors"
              >
                {isRegister ? 'Already have an account? Sign in' : "Don't have an account? Create one"}
              </button>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
