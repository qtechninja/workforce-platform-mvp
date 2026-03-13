import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import Loading from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import Card, { CardBody } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Select } from '../components/ui/Input';
import { useToast } from '../context/ToastContext';
import { ArrowRight, CheckCircle, Users, Clock, BarChart3, Building2 } from 'lucide-react';

const benefits = [
  { icon: Users, title: 'Pre-Screened Candidates', desc: 'Access talent matched to your specific requirements through our intake and segmentation system.' },
  { icon: Clock, title: 'Faster Hiring', desc: 'Reduce time-to-hire with candidates who are already assessed, trained, and ready to work.' },
  { icon: BarChart3, title: 'Pipeline Analytics', desc: 'Track your hiring pipeline, placement outcomes, and engagement metrics in real-time.' },
  { icon: Building2, title: 'Dedicated Support', desc: 'Work with workforce specialists from job posting through placement and follow-up.' },
];

export default function EmployerLandingPage() {
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [form, setForm] = useState({ companyName: '', industry: '', contactName: '', contactEmail: '', region: '' });
  const { addToast } = useToast();

  useEffect(() => {
    api.get('/content/employer')
      .then(res => setContent(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const industryOptions = [
    { value: 'Technology', label: 'Technology' },
    { value: 'Healthcare', label: 'Healthcare' },
    { value: 'Construction', label: 'Construction' },
    { value: 'Manufacturing', label: 'Manufacturing' },
    { value: 'Education', label: 'Education' },
    { value: 'Agriculture', label: 'Agriculture' },
    { value: 'Finance', label: 'Finance' },
    { value: 'Energy', label: 'Energy' },
    { value: 'Other', label: 'Other' },
  ];

  const regionOptions = [
    { value: 'Northeast', label: 'Northeast' },
    { value: 'Southeast', label: 'Southeast' },
    { value: 'Midwest', label: 'Midwest' },
    { value: 'Southwest', label: 'Southwest' },
    { value: 'West Coast', label: 'West Coast' },
    { value: 'Pacific Northwest', label: 'Pacific Northwest' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.companyName) errs.companyName = 'Required';
    if (!form.contactName) errs.contactName = 'Required';
    if (!form.contactEmail) errs.contactEmail = 'Required';
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      await api.post('/employers/request-access', form);
      addToast('Access request submitted! We\'ll be in touch soon.', 'success');
      setShowForm(false);
      setForm({ companyName: '', industry: '', contactName: '', contactEmail: '', region: '' });
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const update = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: undefined }));
  };

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} />;

  return (
    <div>
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-3xl lg:text-4xl font-bold">
              {content[0]?.title || 'Partner With Us'}
            </h1>
            <p className="mt-4 text-lg text-primary-100 leading-relaxed">
              {content[0]?.body || 'Access pre-screened candidates matched to your needs.'}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button onClick={() => setShowForm(true)} className="inline-flex items-center px-6 py-3 bg-white text-primary-700 font-semibold rounded-lg hover:bg-primary-50 transition-colors">
                Request Access <ArrowRight className="ml-2 w-5 h-5" />
              </button>
              <Link to="/login" className="inline-flex items-center px-6 py-3 border-2 border-white/30 text-white font-semibold rounded-lg hover:bg-white/10 transition-colors">
                Employer Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">Why Partner With Us</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map(b => (
              <Card key={b.title}>
                <CardBody className="text-center">
                  <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <b.icon className="w-6 h-6 text-primary-600" />
                  </div>
                  <h3 className="text-base font-semibold text-gray-900 mb-2">{b.title}</h3>
                  <p className="text-sm text-gray-600">{b.desc}</p>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">
            {content[1]?.title || 'How It Works'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {['Register your organization and create your profile', 'Post open positions and set candidate requirements', 'Review matched candidates and manage your hiring pipeline'].map((step, i) => (
              <div key={i} className="text-center">
                <div className="w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-lg font-bold">
                  {i + 1}
                </div>
                <p className="text-sm text-gray-700">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Success Stories */}
      {content[2] && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Card>
              <CardBody className="text-center py-10">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">{content[2].title}</h2>
                <p className="text-gray-600 max-w-2xl mx-auto">{content[2].body}</p>
              </CardBody>
            </Card>
          </div>
        </section>
      )}

      {/* Request Access Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowForm(false)} />
          <div className="relative bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Request Employer Access</h2>
              <p className="text-sm text-gray-500 mt-1">We'll review your request and get back to you within 24 hours.</p>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <Input label="Company Name" value={form.companyName} onChange={update('companyName')} error={formErrors.companyName} required />
              <Select label="Industry" value={form.industry} onChange={update('industry')} options={industryOptions} placeholder="Select industry" />
              <Input label="Contact Name" value={form.contactName} onChange={update('contactName')} error={formErrors.contactName} required />
              <Input label="Contact Email" type="email" value={form.contactEmail} onChange={update('contactEmail')} error={formErrors.contactEmail} required />
              <Select label="Region" value={form.region} onChange={update('region')} options={regionOptions} placeholder="Select region" />
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="secondary" onClick={() => setShowForm(false)} className="flex-1">Cancel</Button>
                <Button type="submit" loading={submitting} className="flex-1">Submit Request</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
