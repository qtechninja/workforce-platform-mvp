import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import Loading from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import Card, { CardBody } from '../components/ui/Card';
import { ArrowRight, Briefcase, GraduationCap, Users, Heart, Stethoscope, Monitor, HardHat, Zap, BookOpen } from 'lucide-react';

const pathwayCards = [
  { icon: Monitor, title: 'Technology', desc: 'Software, data, cybersecurity, and cloud computing careers', color: 'bg-blue-50 text-blue-600', pathway: 'technology' },
  { icon: Stethoscope, title: 'Healthcare', desc: 'Nursing, lab tech, therapy, and healthcare administration', color: 'bg-emerald-50 text-emerald-600', pathway: 'healthcare' },
  { icon: HardHat, title: 'Construction & Trades', desc: 'Electricians, project managers, and sustainable building', color: 'bg-amber-50 text-amber-600', pathway: 'construction' },
  { icon: Zap, title: 'Manufacturing & Energy', desc: 'Solar installation, advanced manufacturing, and energy', color: 'bg-purple-50 text-purple-600', pathway: 'manufacturing' },
  { icon: BookOpen, title: 'Education', desc: 'Teaching, training, instructional design, and admin', color: 'bg-pink-50 text-pink-600', pathway: 'education' },
];

const audienceCards = [
  { icon: Briefcase, title: 'Employers', desc: 'Access a pipeline of qualified, pre-screened candidates.', link: '/employers', action: 'Partner with us' },
  { icon: GraduationCap, title: 'Educators', desc: 'Align programs with workforce demand and connect students.', link: '/educators', action: 'Explore partnerships' },
  { icon: Heart, title: 'Ambassadors', desc: 'Help us reach more communities and change lives.', link: '/ambassadors', action: 'Become an ambassador' },
];

export default function HomePage() {
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/content/homepage')
      .then(res => setContent(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} />;

  const hero = content[0];

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl">
            <h1 className="text-4xl lg:text-5xl font-bold leading-tight">
              {hero?.title || 'Building Tomorrow\'s Workforce Today'}
            </h1>
            <p className="mt-6 text-lg text-primary-100 leading-relaxed">
              {hero?.body || 'Connect with career pathways, training programs, and employers who are shaping the future.'}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/intake" className="inline-flex items-center px-6 py-3 bg-white text-primary-700 font-semibold rounded-lg hover:bg-primary-50 transition-colors">
                Get Started <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
              <Link to="/career-pathways" className="inline-flex items-center px-6 py-3 border-2 border-white/30 text-white font-semibold rounded-lg hover:bg-white/10 transition-colors">
                Explore Pathways
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-3xl font-bold text-primary-600">500+</p>
              <p className="text-sm text-gray-500 mt-1">Participants Placed</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary-600">50+</p>
              <p className="text-sm text-gray-500 mt-1">Employer Partners</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary-600">6</p>
              <p className="text-sm text-gray-500 mt-1">Regions Served</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary-600">92%</p>
              <p className="text-sm text-gray-500 mt-1">Placement Success Rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* Career Pathways */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Explore Career Pathways</h2>
            <p className="mt-3 text-gray-600 max-w-2xl mx-auto">
              Discover in-demand careers with training resources, mentorship, and direct employer connections.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {pathwayCards.map(p => (
              <Link key={p.pathway} to="/career-pathways">
                <Card hover className="h-full">
                  <CardBody>
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${p.color}`}>
                      <p.icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{p.title}</h3>
                    <p className="text-sm text-gray-600">{p.desc}</p>
                  </CardBody>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Audience Sections */}
      <section className="bg-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Who We Serve</h2>
            <p className="mt-3 text-gray-600 max-w-2xl mx-auto">
              Our platform connects job seekers, employers, educators, and community ambassadors.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {audienceCards.map(a => (
              <Card key={a.title} hover className="h-full">
                <CardBody className="flex flex-col h-full">
                  <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center mb-4">
                    <a.icon className="w-6 h-6 text-primary-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{a.title}</h3>
                  <p className="text-sm text-gray-600 flex-1">{a.desc}</p>
                  <Link to={a.link} className="inline-flex items-center mt-4 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors">
                    {a.action} <ArrowRight className="ml-1 w-4 h-4" />
                  </Link>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-primary-600 rounded-2xl px-8 py-12 lg:px-16 text-center text-white">
            <h2 className="text-3xl font-bold">Ready to Start Your Journey?</h2>
            <p className="mt-3 text-primary-100 max-w-xl mx-auto">
              Complete our quick intake form to get matched with career pathways, training programs, and employers.
            </p>
            <Link to="/intake" className="inline-flex items-center mt-8 px-8 py-3 bg-white text-primary-700 font-semibold rounded-lg hover:bg-primary-50 transition-colors">
              Begin Intake Form <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
