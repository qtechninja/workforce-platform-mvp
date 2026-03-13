import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loading from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import Card, { CardBody } from '../components/ui/Card';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import Table from '../components/ui/Table';
import BarChart from '../components/ui/BarChart';
import Button from '../components/ui/Button';
import { Users, Briefcase, CheckCircle, TrendingUp, FileText, Building2, UserPlus, BarChart3 } from 'lucide-react';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [stats, setStats] = useState(null);
  const [pipeline, setPipeline] = useState([]);
  const [regionData, setRegionData] = useState([]);
  const [stageData, setStageData] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [employers, setEmployers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    loadDashboard();
  }, [user]);

  const loadDashboard = async () => {
    try {
      const [statsRes, pipelineRes, regionRes, stageRes, subsRes, empRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/pipeline'),
        api.get('/dashboard/engagement-by-region'),
        api.get('/dashboard/engagement-by-stage'),
        api.get('/intake/submissions'),
        api.get('/employers'),
      ]);
      setStats(statsRes.data);
      setPipeline(pipelineRes.data);
      setRegionData(regionRes.data);
      setStageData(stageRes.data);
      setSubmissions(subsRes.data.slice(0, 10));
      setEmployers(empRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const approveEmployer = async (id) => {
    try {
      await api.put(`/employers/${id}/approve`);
      addToast('Employer approved', 'success');
      loadDashboard();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={loadDashboard} />;

  const pipelineLabels = { new: 'New Leads', reviewed: 'Reviewed', qualified: 'Qualified', matched: 'Matched', placed: 'Placed' };

  return (
    <div>
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-sm text-gray-500 mt-1">Workforce analytics and pipeline management</p>
            </div>
            <div className="flex gap-2">
              <Link to="/admin/reports" className="btn-secondary">
                <FileText className="w-4 h-4 mr-2" /> Reports
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Leads" value={stats.totalSubmissions} subtitle={`${stats.newLeadsThisMonth} this month`} icon={UserPlus} color="primary" />
          <StatCard title="Placements" value={stats.totalPlacements} subtitle={`${stats.confirmedPlacements} confirmed`} icon={CheckCircle} color="emerald" />
          <StatCard title="Active Jobs" value={stats.activeJobs} subtitle={`${stats.totalJobs} total`} icon={Briefcase} color="purple" />
          <StatCard title="Employers" value={stats.approvedEmployers} subtitle={`${stats.totalEmployers} total`} icon={Building2} color="amber" />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Pipeline */}
          <Card>
            <CardBody>
              <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-gray-400" /> Pipeline
              </h3>
              <BarChart
                data={pipeline.map(p => ({ ...p, label: pipelineLabels[p.status] || p.status }))}
                labelKey="label"
                valueKey="count"
                color="primary"
              />
            </CardBody>
          </Card>

          {/* Engagement by Region */}
          <Card>
            <CardBody>
              <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-gray-400" /> By Region
              </h3>
              <BarChart data={regionData} labelKey="region" valueKey="count" color="emerald" />
            </CardBody>
          </Card>

          {/* Engagement by Stage */}
          <Card>
            <CardBody>
              <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-gray-400" /> By Career Stage
              </h3>
              <BarChart data={stageData} labelKey="careerStage" valueKey="count" color="purple" />
            </CardBody>
          </Card>
        </div>

        {/* Recent Submissions */}
        <Card>
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Recent Submissions</h2>
            <span className="text-sm text-gray-500">{stats.totalSubmissions} total</span>
          </div>
          <Table
            columns={[
              { key: 'name', label: 'Name', render: (_, row) => (
                <div>
                  <p className="font-medium text-gray-900">{row.firstName} {row.lastName}</p>
                  <p className="text-xs text-gray-500">{row.email}</p>
                </div>
              )},
              { key: 'careerStage', label: 'Stage', render: (v) => <span className="capitalize text-sm">{v?.replace('-', ' ')}</span> },
              { key: 'region', label: 'Region' },
              { key: 'status', label: 'Status', render: (v) => <Badge status={v}>{v}</Badge> },
              { key: 'createdAt', label: 'Date', render: (v) => new Date(v).toLocaleDateString() },
            ]}
            data={submissions}
          />
        </Card>

        {/* Pending Employers */}
        {employers.filter(e => e.accessStatus === 'pending').length > 0 && (
          <Card>
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Pending Employer Approvals</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {employers.filter(e => e.accessStatus === 'pending').map(emp => (
                <div key={emp.id} className="p-6 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{emp.companyName}</p>
                    <p className="text-sm text-gray-500">{emp.contactName} &middot; {emp.contactEmail}</p>
                    <div className="flex gap-2 mt-1">
                      {emp.industry && <Badge variant="primary">{emp.industry}</Badge>}
                      {emp.region && <Badge variant="gray">{emp.region}</Badge>}
                    </div>
                  </div>
                  <Button onClick={() => approveEmployer(emp.id)}>
                    Approve
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
