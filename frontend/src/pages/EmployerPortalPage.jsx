import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import Card, { CardBody } from '../components/ui/Card';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { Briefcase, Users, CheckCircle, MapPin, DollarSign, Plus, Eye, Building2, TrendingUp } from 'lucide-react';

export default function EmployerPortalPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [employer, setEmployer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  useEffect(() => {
    if (!user || (user.role !== 'employer' && user.role !== 'admin')) {
      navigate('/login');
      return;
    }
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      const [jobsRes, employersRes] = await Promise.all([
        api.get('/jobs'),
        api.get('/employers'),
      ]);

      const userEmployer = employersRes.data.find(e => e.userId === user.id);
      setEmployer(userEmployer);

      if (user.role === 'admin') {
        setJobs(jobsRes.data);
      } else if (userEmployer) {
        setJobs(jobsRes.data.filter(j => j.employerId === userEmployer.id));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const viewApplicants = async (job) => {
    setSelectedJob(job);
    setLoadingApplicants(true);
    try {
      const res = await api.get(`/jobs/${job.id}/applicants`);
      setApplicants(res.data);
    } catch (err) {
      setApplicants([]);
    } finally {
      setLoadingApplicants(false);
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  const activeJobs = jobs.filter(j => j.status === 'active').length;
  const totalApplicants = jobs.reduce((sum, j) => sum, 0);

  return (
    <div>
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Employer Portal</h1>
              <p className="text-sm text-gray-500 mt-1">
                {employer ? employer.companyName : 'Manage your job postings and candidates'}
              </p>
            </div>
            <Link to="/employer-portal/post-job" className="btn-primary">
              <Plus className="w-4 h-4 mr-2" /> Post New Job
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Active Jobs" value={activeJobs} icon={Briefcase} color="primary" />
          <StatCard title="Total Jobs" value={jobs.length} icon={Building2} color="purple" />
          <StatCard title="Engagement Score" value={employer?.engagementScore || 0} icon={TrendingUp} color="emerald" />
          <StatCard title="Status" value={employer?.accessStatus === 'approved' ? 'Approved' : 'Pending'} icon={CheckCircle} color={employer?.accessStatus === 'approved' ? 'emerald' : 'amber'} />
        </div>

        {/* Jobs List */}
        <Card>
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Your Job Postings</h2>
          </div>
          {jobs.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No jobs posted yet"
              message="Create your first job posting to start attracting candidates."
              action="Post a Job"
              onAction={() => navigate('/employer-portal/post-job')}
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {jobs.map(job => (
                <div key={job.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base font-semibold text-gray-900">{job.title}</h3>
                        <Badge status={job.status}>{job.status}</Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                        {job.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" /> {job.location}
                          </span>
                        )}
                        {job.salaryRange && (
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-3.5 h-3.5" /> {job.salaryRange}
                          </span>
                        )}
                        {job.careerPathway && (
                          <Badge variant="primary">{job.careerPathway}</Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="secondary" onClick={() => viewApplicants(job)}>
                        <Eye className="w-4 h-4 mr-1" /> Applicants
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Applicants Modal */}
      <Modal isOpen={!!selectedJob} onClose={() => setSelectedJob(null)} title={`Applicants — ${selectedJob?.title}`} size="lg">
        {loadingApplicants ? (
          <Loading message="Loading applicants..." />
        ) : applicants.length === 0 ? (
          <EmptyState icon={Users} title="No applicants yet" message="Candidates who match this position will appear here." />
        ) : (
          <Table
            columns={[
              { key: 'name', label: 'Name', render: (_, row) => `${row.firstName} ${row.lastName}` },
              { key: 'email', label: 'Email' },
              { key: 'careerStage', label: 'Career Stage', render: (v) => <Badge variant="primary">{v}</Badge> },
              { key: 'status', label: 'Status', render: (v) => <Badge status={v}>{v}</Badge> },
            ]}
            data={applicants}
          />
        )}
      </Modal>
    </div>
  );
}
