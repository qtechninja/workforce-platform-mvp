import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loading from '../components/ui/Loading';
import ErrorState from '../components/ui/ErrorState';
import Card, { CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import BarChart from '../components/ui/BarChart';
import { ArrowLeft, Download, FileText, TrendingUp, Users, Briefcase } from 'lucide-react';

export default function AdminReportingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [placements, setPlacements] = useState([]);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(null);
  const [activeTab, setActiveTab] = useState('placements');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    loadReports();
  }, [user]);

  const loadReports = async () => {
    try {
      const [placementsRes, trendsRes] = await Promise.all([
        api.get('/reports/placements'),
        api.get('/reports/trends'),
      ]);
      setPlacements(placementsRes.data);
      setTrends(trendsRes.data.trends || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = async (type) => {
    setExporting(type);
    try {
      const blob = await api.get(`/reports/export?format=csv&type=${type}`);
      if (blob instanceof Blob) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}-report.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
        addToast(`${type} report downloaded`, 'success');
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setExporting(null);
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={loadReports} />;

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const formattedTrends = trends.map(t => ({
    ...t,
    label: t.month ? monthNames[parseInt(t.month.split('-')[1]) - 1] + ' ' + t.month.split('-')[0] : t.month,
  }));

  const tabs = [
    { key: 'placements', label: 'Placements', icon: Briefcase },
    { key: 'trends', label: 'Trends', icon: TrendingUp },
  ];

  const outcomeStats = placements.reduce((acc, p) => {
    const key = p.outcome || 'pending';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link to="/admin" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
              <p className="text-sm text-gray-500 mt-1">Filterable metrics, trends, and exportable data</p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" loading={exporting === 'placements'} onClick={() => exportCSV('placements')}>
                <Download className="w-4 h-4 mr-2" /> Placements CSV
              </Button>
              <Button variant="secondary" loading={exporting === 'submissions'} onClick={() => exportCSV('submissions')}>
                <Download className="w-4 h-4 mr-2" /> Submissions CSV
              </Button>
              <Button variant="secondary" loading={exporting === 'engagement'} onClick={() => exportCSV('engagement')}>
                <Download className="w-4 h-4 mr-2" /> Engagement CSV
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === tab.key
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <tab.icon className="w-4 h-4" /> {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'placements' && (
          <>
            {/* Outcome Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card>
                <CardBody className="text-center">
                  <p className="text-3xl font-bold text-gray-900">{placements.length}</p>
                  <p className="text-sm text-gray-500 mt-1">Total Placements</p>
                </CardBody>
              </Card>
              <Card>
                <CardBody className="text-center">
                  <p className="text-3xl font-bold text-emerald-600">{outcomeStats.successful || 0}</p>
                  <p className="text-sm text-gray-500 mt-1">Successful</p>
                </CardBody>
              </Card>
              <Card>
                <CardBody className="text-center">
                  <p className="text-3xl font-bold text-amber-600">{outcomeStats.pending || 0}</p>
                  <p className="text-sm text-gray-500 mt-1">Pending Outcome</p>
                </CardBody>
              </Card>
            </div>

            {/* Placement Table */}
            <Card>
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Placement Details</h2>
              </div>
              <Table
                columns={[
                  { key: 'candidate', label: 'Candidate', render: (_, row) => (
                    <div>
                      <p className="font-medium text-gray-900">{row.firstName} {row.lastName}</p>
                      <p className="text-xs text-gray-500">{row.candidateEmail}</p>
                    </div>
                  )},
                  { key: 'jobTitle', label: 'Job' },
                  { key: 'employerName', label: 'Employer' },
                  { key: 'status', label: 'Status', render: (v) => <Badge status={v}>{v}</Badge> },
                  { key: 'outcome', label: 'Outcome', render: (v) => v ? <Badge status={v}>{v}</Badge> : <span className="text-gray-400">—</span> },
                  { key: 'placedAt', label: 'Placed', render: (v) => new Date(v).toLocaleDateString() },
                ]}
                data={placements}
              />
            </Card>
          </>
        )}

        {activeTab === 'trends' && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Submission Trends */}
              <Card>
                <CardBody>
                  <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-gray-400" /> Submission Trends
                  </h3>
                  {formattedTrends.length > 0 ? (
                    <BarChart data={formattedTrends} labelKey="label" valueKey="submissions" color="primary" />
                  ) : (
                    <p className="text-sm text-gray-500 text-center py-8">No trend data available</p>
                  )}
                </CardBody>
              </Card>

              {/* Placement Trends */}
              <Card>
                <CardBody>
                  <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-gray-400" /> Placement Trends
                  </h3>
                  {formattedTrends.length > 0 ? (
                    <BarChart data={formattedTrends} labelKey="label" valueKey="placements" color="emerald" />
                  ) : (
                    <p className="text-sm text-gray-500 text-center py-8">No trend data available</p>
                  )}
                </CardBody>
              </Card>
            </div>

            {/* Monthly Data Table */}
            <Card>
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Monthly Breakdown</h2>
              </div>
              <Table
                columns={[
                  { key: 'label', label: 'Month' },
                  { key: 'submissions', label: 'Submissions', render: (v) => <span className="font-medium">{v}</span> },
                  { key: 'placements', label: 'Placements', render: (v) => <span className="font-medium">{v}</span> },
                  { key: 'rate', label: 'Conversion', render: (_, row) => {
                    const rate = row.submissions > 0 ? Math.round((row.placements / row.submissions) * 100) : 0;
                    return <Badge variant={rate > 30 ? 'success' : rate > 0 ? 'warning' : 'gray'}>{rate}%</Badge>;
                  }},
                ]}
                data={formattedTrends}
              />
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
