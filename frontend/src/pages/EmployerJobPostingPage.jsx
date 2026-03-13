import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Card, { CardBody } from '../components/ui/Card';
import Input from '../components/ui/Input';
import { Textarea, Select } from '../components/ui/Input';
import Button from '../components/ui/Button';
import { ArrowLeft, Briefcase } from 'lucide-react';

const pathwayOptions = [
  { value: 'Technology', label: 'Technology' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Construction', label: 'Construction' },
  { value: 'Manufacturing', label: 'Manufacturing' },
  { value: 'Education', label: 'Education' },
  { value: 'Energy', label: 'Energy' },
  { value: 'Finance', label: 'Finance' },
  { value: 'Agriculture', label: 'Agriculture' },
];

const regionOptions = [
  { value: 'Northeast', label: 'Northeast' },
  { value: 'Southeast', label: 'Southeast' },
  { value: 'Midwest', label: 'Midwest' },
  { value: 'Southwest', label: 'Southwest' },
  { value: 'West Coast', label: 'West Coast' },
  { value: 'Pacific Northwest', label: 'Pacific Northwest' },
];

export default function EmployerJobPostingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    title: '', description: '', location: '', region: '',
    careerPathway: '', requirements: '', salaryRange: '', expiresAt: ''
  });

  useEffect(() => {
    if (!user || (user.role !== 'employer' && user.role !== 'admin')) {
      navigate('/login');
    }
  }, [user]);

  const update = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Job title is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await api.post('/jobs', form);
      addToast('Job posted successfully!', 'success');
      navigate('/employer-portal');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button
            onClick={() => navigate('/employer-portal')}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Portal
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Post a New Job</h1>
              <p className="text-sm text-gray-500">Fill in the details to create a new job posting</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardBody>
            <form onSubmit={handleSubmit} className="space-y-6">
              <Input
                label="Job Title"
                value={form.title}
                onChange={update('title')}
                error={errors.title}
                placeholder="e.g. Junior Software Developer"
                required
              />

              <Textarea
                label="Job Description"
                value={form.description}
                onChange={update('description')}
                error={errors.description}
                placeholder="Describe the role, responsibilities, and what makes this opportunity great..."
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Location"
                  value={form.location}
                  onChange={update('location')}
                  placeholder="e.g. San Francisco, CA or Remote"
                />
                <Select
                  label="Region"
                  value={form.region}
                  onChange={update('region')}
                  options={regionOptions}
                  placeholder="Select region"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Career Pathway"
                  value={form.careerPathway}
                  onChange={update('careerPathway')}
                  options={pathwayOptions}
                  placeholder="Select pathway"
                />
                <Input
                  label="Salary Range"
                  value={form.salaryRange}
                  onChange={update('salaryRange')}
                  placeholder="e.g. $65,000 - $85,000"
                />
              </div>

              <Textarea
                label="Requirements"
                value={form.requirements}
                onChange={update('requirements')}
                placeholder="List required skills, certifications, and experience..."
              />

              <Input
                label="Expires At"
                type="date"
                value={form.expiresAt}
                onChange={update('expiresAt')}
              />

              <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                <Button type="button" variant="secondary" onClick={() => navigate('/employer-portal')}>
                  Cancel
                </Button>
                <Button type="submit" loading={submitting}>
                  Post Job
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
