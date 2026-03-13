import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import Loading from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import Card, { CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { ArrowRight, Monitor, Stethoscope, HardHat, Zap, BookOpen, MapPin, DollarSign, Briefcase } from 'lucide-react';

const pathwayIcons = {
  technology: Monitor,
  healthcare: Stethoscope,
  construction: HardHat,
  manufacturing: Zap,
  education: BookOpen,
};

const pathwayColors = {
  technology: 'bg-blue-50 text-blue-600 border-blue-200',
  healthcare: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  construction: 'bg-amber-50 text-amber-600 border-amber-200',
  manufacturing: 'bg-purple-50 text-purple-600 border-purple-200',
  education: 'bg-pink-50 text-pink-600 border-pink-200',
};

export default function CareerPathwaysPage() {
  const [content, setContent] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activePathway, setActivePathway] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/content/career-pathways'),
      api.get('/jobs?status=active'),
    ])
      .then(([contentRes, jobsRes]) => {
        setContent(contentRes.data);
        setJobs(jobsRes.data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  const filteredJobs = activePathway
    ? jobs.filter(j => j.careerPathway?.toLowerCase() === activePathway)
    : jobs;

  return (
    <div>
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl lg:text-4xl font-bold">Career Pathways</h1>
          <p className="mt-3 text-primary-100 max-w-2xl text-lg">
            Explore diverse career opportunities across industries. Each pathway includes training, mentorship, and direct employer connections.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Pathway Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {content.map(block => {
            const pathway = block.pathway;
            const Icon = pathwayIcons[pathway] || Briefcase;
            const colorClass = pathwayColors[pathway] || 'bg-gray-50 text-gray-600 border-gray-200';
            const isActive = activePathway === pathway;
            const jobCount = jobs.filter(j => j.careerPathway?.toLowerCase() === pathway).length;

            return (
              <Card
                key={block.id}
                hover
                onClick={() => setActivePathway(isActive ? null : pathway)}
                className={isActive ? 'ring-2 ring-primary-500 border-primary-300' : ''}
              >
                <CardBody>
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClass}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    {jobCount > 0 && (
                      <Badge variant="success">{jobCount} open {jobCount === 1 ? 'role' : 'roles'}</Badge>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{block.title}</h3>
                  <p className="text-sm text-gray-600">{block.body}</p>
                </CardBody>
              </Card>
            );
          })}
        </div>

        {/* Job Listings */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {activePathway ? `${activePathway.charAt(0).toUpperCase() + activePathway.slice(1)} Jobs` : 'All Open Positions'}
            </h2>
            {activePathway && (
              <button
                onClick={() => setActivePathway(null)}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                Show all
              </button>
            )}
          </div>

          {filteredJobs.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No open positions in this pathway right now.</p>
              <Link to="/intake" className="text-sm text-primary-600 hover:text-primary-700 font-medium mt-2 inline-block">
                Register your interest
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredJobs.map(job => (
                <Card key={job.id} hover>
                  <CardBody>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                          <Badge status={job.status}>{job.status}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{job.employerName}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          {job.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" /> {job.location}
                            </span>
                          )}
                          {job.salaryRange && (
                            <span className="flex items-center gap-1">
                              <DollarSign className="w-4 h-4" /> {job.salaryRange}
                            </span>
                          )}
                          {job.careerPathway && (
                            <Badge variant="primary">{job.careerPathway}</Badge>
                          )}
                        </div>
                      </div>
                      <Link to="/intake" className="btn-primary text-sm whitespace-nowrap">
                        Apply Now <ArrowRight className="w-4 h-4 ml-1" />
                      </Link>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <p className="text-gray-600 mb-4">Don't see the right fit? Complete our intake form and we'll match you with opportunities.</p>
          <Link to="/intake" className="btn-primary">
            Complete Intake Form <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </div>
    </div>
  );
}
