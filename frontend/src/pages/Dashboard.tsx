import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Bug, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

const Dashboard = () => {
  const { user, token } = useAuth();
  const [bugs, setBugs] = useState([]);
  const [stats, setStats] = useState({ totalBugs: 0, openBugs: 0, resolvedBugs: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBugs = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/bugs/user/my-bugs', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setBugs(data.data?.bugs || []);
      } catch (err) {
        setBugs([]);
      }
      setLoading(false);
    };
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/bugs/user/statistics', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setStats({
          totalBugs: data.data?.overview?.totalBugs || 0,
          openBugs: data.data?.overview?.openBugs || 0,
          resolvedBugs: data.data?.overview?.resolvedBugs || 0
        });
      } catch (err) {
        setStats({ totalBugs: 0, openBugs: 0, resolvedBugs: 0 });
      }
    };
    if (token) {
      fetchBugs();
      fetchStats();
    }
  }, [token]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open':
        return <AlertCircle className="h-4 w-4 text-red-400" />;
      case 'resolved':
        return <CheckCircle className="h-4 w-4 text-green-400" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'text-red-400 bg-red-400/10';
      case 'resolved':
        return 'text-green-400 bg-green-400/10';
      default:
        return 'text-yellow-400 bg-yellow-400/10';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                Welcome back, {user?.user_metadata?.full_name || 'Developer'}!
              </h1>
              <p className="text-slate-300">
                Track and manage your bug reports with AI-powered solutions
              </p>
            </div>
            <Link to="/submit">
              <Button className="bg-purple-600 hover:bg-purple-700">
                <Plus className="mr-2 h-4 w-4" />
                Submit Bug
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700">
            <div className="flex items-center">
              <Bug className="h-8 w-8 text-purple-400" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-white">{stats.totalBugs}</p>
                <p className="text-slate-400">Total Reports</p>
              </div>
            </div>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700">
            <div className="flex items-center">
              <AlertCircle className="h-8 w-8 text-red-400" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-white">{stats.openBugs}</p>
                <p className="text-slate-400">Open Issues</p>
              </div>
            </div>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-400" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-white">{stats.resolvedBugs}</p>
                <p className="text-slate-400">Resolved</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bug Reports Table */}
        <div className="bg-slate-800/50 rounded-lg border border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-700">
            <h2 className="text-xl font-semibold text-white">Recent Bug Reports</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-700/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Tags
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Language
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Framework
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {loading ? (
                  <tr><td colSpan={10} className="text-center text-slate-400 py-8">Loading...</td></tr>
                ) : bugs.length === 0 ? (
                  <tr><td colSpan={10} className="text-center text-slate-400 py-8">No bug reports found.</td></tr>
                ) : (
                  bugs.map((bug: any) => (
                    <tr key={bug._id || bug.id} className="hover:bg-slate-700/30">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-white">{bug.title}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(bug.status)}`}>
                          {getStatusIcon(bug.status)}
                          <span className="ml-1 capitalize">{bug.status}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-wrap gap-1">
                          {bug.tags && bug.tags.map((tag: string) => (
                            <span
                              key={tag}
                              className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-purple-400/10 text-purple-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                        {bug.createdAt ? bug.createdAt.substring(0, 10) : ''}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                        {bug.priority}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                        {bug.language}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                        {bug.framework}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300 max-w-xs truncate" title={bug.description}>
                        {bug.description}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300 max-w-xs truncate" title={bug.code}>
                        {bug.code}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <Link to={`/bugs/${bug._id || bug.id}`}>
                          <Button variant="ghost" size="sm" className="text-purple-400 hover:text-purple-300">
                            View Details
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
