import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import Loading from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import Card, { CardBody } from '../components/ui/Card';
import { ArrowRight, Heart, Users, Award, Megaphone, Star, MapPin } from 'lucide-react';

const impactStats = [
  { value: '200+', label: 'Referrals Made' },
  { value: '35', label: 'Sessions Hosted' },
  { value: '12', label: 'Communities Reached' },
  { value: '85%', label: 'Engagement Rate' },
];

const benefits = [
  { icon: Award, title: 'Training & Resources', desc: 'Receive comprehensive training materials and resources to effectively promote workforce opportunities in your community.' },
  { icon: Star, title: 'Recognition', desc: 'Earn recognition for your community impact, build your professional portfolio, and grow your network.' },
  { icon: Megaphone, title: 'Events & Networking', desc: 'Access exclusive networking events, host information sessions, and connect with workforce leaders.' },
  { icon: MapPin, title: 'Local Impact', desc: 'Make a difference right where you live by connecting neighbors and community members with life-changing careers.' },
];

export default function AmbassadorLandingPage() {
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/content/ambassador')
      .then(res => setContent(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} />;

  return (
    <div>
      <section className="bg-gradient-to-br from-purple-600 to-purple-800 text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Heart className="w-8 h-8" />
              <span className="text-purple-200 font-medium">Community Ambassadors</span>
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold">
              {content[0]?.title || 'Become an Ambassador'}
            </h1>
            <p className="mt-4 text-lg text-purple-100 leading-relaxed">
              {content[0]?.body || 'Help us reach more communities by sharing career opportunities and guiding individuals through their workforce journey.'}
            </p>
            <Link to="/intake" className="inline-flex items-center mt-8 px-6 py-3 bg-white text-purple-700 font-semibold rounded-lg hover:bg-purple-50 transition-colors">
              Apply Now <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {impactStats.map(s => (
              <div key={s.label}>
                <p className="text-3xl font-bold text-purple-600">{s.value}</p>
                <p className="text-sm text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">
            {content[1]?.title || 'Ambassador Benefits'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {benefits.map(b => (
              <Card key={b.title}>
                <CardBody className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <b.icon className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-1">{b.title}</h3>
                    <p className="text-sm text-gray-600">{b.desc}</p>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Community Impact */}
      {content[2] && (
        <section className="bg-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{content[2].title}</h2>
              <p className="text-gray-600 leading-relaxed">{content[2].body}</p>
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-purple-600 rounded-2xl px-8 py-12 lg:px-16 text-center text-white">
            <h2 className="text-3xl font-bold">Ready to Make a Difference?</h2>
            <p className="mt-3 text-purple-100 max-w-xl mx-auto">
              Join our growing team of workforce ambassadors and help connect communities with career opportunities.
            </p>
            <Link to="/intake" className="inline-flex items-center mt-8 px-8 py-3 bg-white text-purple-700 font-semibold rounded-lg hover:bg-purple-50 transition-colors">
              Become an Ambassador <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
