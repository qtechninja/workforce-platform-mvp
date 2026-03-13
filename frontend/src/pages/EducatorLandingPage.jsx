import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import Loading from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import Card, { CardBody } from '../components/ui/Card';
import { ArrowRight, BookOpen, Users, BarChart3, GraduationCap, School, LineChart } from 'lucide-react';

const features = [
  { icon: School, title: 'Curriculum Alignment', desc: 'Get data-driven insights on in-demand skills to align your programs with real workforce demand.' },
  { icon: Users, title: 'Student Pipeline', desc: 'Create direct pathways from your classrooms to careers. Match students with employers hiring in their fields.' },
  { icon: LineChart, title: 'Outcome Tracking', desc: 'Track graduate outcomes, demonstrate program effectiveness, and access workforce analytics for reporting.' },
];

export default function EducatorLandingPage() {
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/content/educator')
      .then(res => setContent(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} />;

  return (
    <div>
      <section className="bg-gradient-to-br from-emerald-600 to-emerald-800 text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-4">
              <GraduationCap className="w-8 h-8" />
              <span className="text-emerald-200 font-medium">For Educators</span>
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold">
              {content[0]?.title || 'Educator Partnerships'}
            </h1>
            <p className="mt-4 text-lg text-emerald-100 leading-relaxed">
              {content[0]?.body || 'Align your programs with workforce demand and connect students directly to career opportunities.'}
            </p>
            <Link to="/intake" className="inline-flex items-center mt-8 px-6 py-3 bg-white text-emerald-700 font-semibold rounded-lg hover:bg-emerald-50 transition-colors">
              Partner With Us <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map(f => (
              <Card key={f.title}>
                <CardBody>
                  <div className="w-12 h-12 bg-emerald-50 rounded-lg flex items-center justify-center mb-4">
                    <f.icon className="w-6 h-6 text-emerald-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{f.title}</h3>
                  <p className="text-sm text-gray-600">{f.desc}</p>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Content Blocks */}
      {content.slice(1).map((block, i) => (
        <section key={block.id} className={`py-12 ${i % 2 === 0 ? 'bg-white' : ''}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{block.title}</h2>
              <p className="text-gray-600 leading-relaxed">{block.body}</p>
            </div>
          </div>
        </section>
      ))}

      {/* CTA */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-emerald-600 rounded-2xl px-8 py-12 lg:px-16 text-center text-white">
            <h2 className="text-3xl font-bold">Connect Your Students to Careers</h2>
            <p className="mt-3 text-emerald-100 max-w-xl mx-auto">
              Join our network of educator partners and help your students find meaningful career pathways.
            </p>
            <Link to="/intake" className="inline-flex items-center mt-8 px-8 py-3 bg-white text-emerald-700 font-semibold rounded-lg hover:bg-emerald-50 transition-colors">
              Get Started <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
