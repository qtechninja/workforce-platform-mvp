import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useToast } from '../context/ToastContext';
import Card, { CardBody } from '../components/ui/Card';
import Input from '../components/ui/Input';
import { Select } from '../components/ui/Input';
import Button from '../components/ui/Button';
import { ArrowRight, ArrowLeft, CheckCircle, User, Compass, Heart, MapPin, Shield } from 'lucide-react';

const steps = [
  { label: 'Personal Info', icon: User },
  { label: 'Career Stage', icon: Compass },
  { label: 'Interests', icon: Heart },
  { label: 'Background', icon: MapPin },
  { label: 'Review & Submit', icon: Shield },
];

const careerStageOptions = [
  { value: 'exploring', label: 'Exploring options — I\'m not sure what career path to take' },
  { value: 'early-career', label: 'Early career — I\'m just starting out or recently graduated' },
  { value: 'mid-career', label: 'Mid-career — I have experience and want to advance' },
  { value: 'career-change', label: 'Career change — I want to switch to a new field' },
  { value: 'returning', label: 'Returning to work — I\'m re-entering the workforce' },
];

const educationOptions = [
  { value: 'high-school', label: 'High School / GED' },
  { value: 'some-college', label: 'Some College' },
  { value: 'associates', label: 'Associate\'s Degree' },
  { value: 'bachelors', label: 'Bachelor\'s Degree' },
  { value: 'masters', label: 'Master\'s Degree' },
  { value: 'doctorate', label: 'Doctorate' },
];

const regionOptions = [
  { value: 'Northeast', label: 'Northeast' },
  { value: 'Southeast', label: 'Southeast' },
  { value: 'Midwest', label: 'Midwest' },
  { value: 'Southwest', label: 'Southwest' },
  { value: 'West Coast', label: 'West Coast' },
  { value: 'Pacific Northwest', label: 'Pacific Northwest' },
];

const interestOptions = [
  'Technology', 'Healthcare', 'Construction', 'Manufacturing', 'Education', 'Finance', 'Agriculture', 'Energy'
];

const participationOptions = [
  'Career Fair', 'Skills Training', 'Workshop', 'Mentorship Program', 'Job Fair', 'Bootcamp', 'Networking Event', 'Reentry Program', 'None'
];

export default function IntakeFlowPage() {
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    careerStage: '', educationLevel: '',
    interests: [],
    region: '', participationHistory: [],
    contactPermission: true, sharePermission: true,
  });
  const { addToast } = useToast();
  const navigate = useNavigate();

  const update = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const toggleItem = (field, item) => {
    setForm(prev => {
      const list = prev[field];
      return {
        ...prev,
        [field]: list.includes(item) ? list.filter(i => i !== item) : [...list, item]
      };
    });
  };

  const validateStep = () => {
    const errs = {};
    if (step === 0) {
      if (!form.firstName.trim()) errs.firstName = 'First name is required';
      if (!form.lastName.trim()) errs.lastName = 'Last name is required';
      if (!form.email.trim()) errs.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email address';
    }
    if (step === 1) {
      if (!form.careerStage) errs.careerStage = 'Please select your career stage';
    }
    if (step === 2) {
      if (form.interests.length === 0) errs.interests = 'Please select at least one interest';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const nextStep = () => {
    if (validateStep()) setStep(s => Math.min(s + 1, steps.length - 1));
  };

  const prevStep = () => setStep(s => Math.max(s - 1, 0));

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await api.post('/intake/submit', {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        careerStage: form.careerStage,
        interests: form.interests,
        educationLevel: form.educationLevel,
        region: form.region,
        participationHistory: form.participationHistory.filter(p => p !== 'None'),
        permissions: { contact: form.contactPermission, share: form.sharePermission },
      });
      setSubmitted(true);
      addToast('Intake form submitted successfully!', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">You're All Set!</h1>
          <p className="text-gray-600 mb-6">
            Thank you, {form.firstName}! Your intake form has been submitted. Our team will review your information and connect you with relevant career opportunities.
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="secondary" onClick={() => navigate('/career-pathways')}>
              Explore Pathways
            </Button>
            <Button onClick={() => navigate('/')}>
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl lg:text-3xl font-bold">Workforce Intake Form</h1>
          <p className="mt-2 text-primary-100">Tell us about yourself so we can match you with the right opportunities.</p>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            {steps.map((s, i) => (
              <div key={i} className="flex flex-col items-center flex-1">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  i < step ? 'bg-emerald-500 text-white' :
                  i === step ? 'bg-primary-600 text-white' :
                  'bg-gray-200 text-gray-500'
                }`}>
                  {i < step ? <CheckCircle className="w-5 h-5" /> : <s.icon className="w-5 h-5" />}
                </div>
                <span className={`text-xs mt-1.5 hidden sm:block ${i <= step ? 'text-gray-900 font-medium' : 'text-gray-400'}`}>
                  {s.label}
                </span>
              </div>
            ))}
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5 mt-3">
            <div
              className="bg-primary-600 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${(step / (steps.length - 1)) * 100}%` }}
            />
          </div>
        </div>

        <Card>
          <CardBody className="py-8">
            {/* Step 0: Personal Info */}
            {step === 0 && (
              <div className="space-y-5">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Personal Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="First Name" value={form.firstName} onChange={update('firstName')} error={errors.firstName} placeholder="John" required />
                  <Input label="Last Name" value={form.lastName} onChange={update('lastName')} error={errors.lastName} placeholder="Smith" required />
                </div>
                <Input label="Email" type="email" value={form.email} onChange={update('email')} error={errors.email} placeholder="john@example.com" required />
                <Input label="Phone" type="tel" value={form.phone} onChange={update('phone')} placeholder="555-123-4567" />
              </div>
            )}

            {/* Step 1: Career Stage */}
            {step === 1 && (
              <div className="space-y-5">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Where Are You in Your Career?</h2>
                {errors.careerStage && <p className="text-sm text-red-600">{errors.careerStage}</p>}
                <div className="space-y-3">
                  {careerStageOptions.map(opt => (
                    <label
                      key={opt.value}
                      className={`flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        form.careerStage === opt.value
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="careerStage"
                        value={opt.value}
                        checked={form.careerStage === opt.value}
                        onChange={update('careerStage')}
                        className="mt-0.5 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm text-gray-700">{opt.label}</span>
                    </label>
                  ))}
                </div>
                <Select
                  label="Education Level"
                  value={form.educationLevel}
                  onChange={update('educationLevel')}
                  options={educationOptions}
                  placeholder="Select education level"
                />
              </div>
            )}

            {/* Step 2: Interests */}
            {step === 2 && (
              <div className="space-y-5">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">What Industries Interest You?</h2>
                <p className="text-sm text-gray-500">Select all that apply</p>
                {errors.interests && <p className="text-sm text-red-600">{errors.interests}</p>}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {interestOptions.map(interest => (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleItem('interests', interest)}
                      className={`p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                        form.interests.includes(interest)
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Background */}
            {step === 3 && (
              <div className="space-y-5">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Background</h2>
                <Select
                  label="Region"
                  value={form.region}
                  onChange={update('region')}
                  options={regionOptions}
                  placeholder="Select your region"
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Have you participated in any workforce programs?
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {participationOptions.map(item => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleItem('participationHistory', item)}
                        className={`px-3 py-2 rounded-lg border text-xs font-medium transition-all ${
                          form.participationHistory.includes(item)
                            ? 'border-primary-500 bg-primary-50 text-primary-700'
                            : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Review */}
            {step === 4 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Review Your Information</h2>

                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Personal Info</h3>
                    <p className="text-sm text-gray-900">{form.firstName} {form.lastName}</p>
                    <p className="text-sm text-gray-600">{form.email}</p>
                    {form.phone && <p className="text-sm text-gray-600">{form.phone}</p>}
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Career Stage</h3>
                    <p className="text-sm text-gray-900 capitalize">{form.careerStage.replace('-', ' ')}</p>
                    {form.educationLevel && <p className="text-sm text-gray-600 capitalize">{form.educationLevel.replace('-', ' ')}</p>}
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Interests</h3>
                    <div className="flex flex-wrap gap-2">
                      {form.interests.map(i => (
                        <span key={i} className="badge-primary">{i}</span>
                      ))}
                    </div>
                  </div>

                  {form.region && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Region</h3>
                      <p className="text-sm text-gray-900">{form.region}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-3 border-t border-gray-200 pt-4">
                  <h3 className="text-sm font-semibold text-gray-700">Permissions</h3>
                  <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.contactPermission}
                      onChange={(e) => setForm(prev => ({ ...prev, contactPermission: e.target.checked }))}
                      className="rounded text-primary-600 focus:ring-primary-500"
                    />
                    I consent to being contacted about career opportunities
                  </label>
                  <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.sharePermission}
                      onChange={(e) => setForm(prev => ({ ...prev, sharePermission: e.target.checked }))}
                      className="rounded text-primary-600 focus:ring-primary-500"
                    />
                    I consent to my information being shared with employer partners
                  </label>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
              <Button
                variant="secondary"
                onClick={prevStep}
                disabled={step === 0}
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
              </Button>
              {step < steps.length - 1 ? (
                <Button onClick={nextStep}>
                  Next <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button onClick={handleSubmit} loading={submitting}>
                  <CheckCircle className="w-4 h-4 mr-2" /> Submit
                </Button>
              )}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
