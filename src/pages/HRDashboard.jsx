import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from 'recharts';
import api from '../api/axiosClient';
import { Smile, Frown, Meh, Users, Clipboard } from 'lucide-react';

export default function HRDashboard() {
  // Fetch exits
  const { data: exits, isLoading: exitsLoading } = useQuery({
    queryKey: ['allExits'],
    queryFn: async () => {
      const res = await api.get('/exit-requests');
      return res.data;
    }
  });

  // Fetch exit interview feedback analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['exitAnalytics'],
    queryFn: async () => {
      const res = await api.get('/exit-interviews/analytics');
      return res.data;
    }
  });

  // Fetch detailed exit interview survey results
  const { data: feedbackList } = useQuery({
    queryKey: ['exitFeedbackList'],
    queryFn: async () => {
      const res = await api.get('/exit-interviews');
      return res.data;
    }
  });

  const pendingCount = exits?.filter(e => e.status === 'Pending').length || 0;
  const approvedCount = exits?.filter(e => e.status === 'Approved').length || 0;
  const completedCount = exits?.filter(e => e.status === 'Completed').length || 0;

  const COLORS = ['#5E6337', '#1EA2DC', '#F8A91B', '#FAE7C1', '#A3243C'];

  const getReasonStats = () => {
    if (!exits) return [];
    const stats = exits.reduce((acc, curr) => {
      acc[curr.reason] = (acc[curr.reason] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(stats).map(([name, value]) => ({ name, value }));
  };

  const getDepartmentStats = () => {
    if (!exits) return [];
    const stats = exits.reduce((acc, curr) => {
      const dept = curr.department || 'Engineering';
      acc[dept] = (acc[dept] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(stats).map(([name, exits]) => ({ name, exits }));
  };

  const getSentimentChartData = () => {
    if (!analytics?.sentimentDistribution) return [];
    return Object.entries(analytics.sentimentDistribution).map(([name, value]) => ({ name, value }));
  };

  return (
    <div className="hr-dashboard" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '3rem' }}>
      <div>
        <h1>HR Analytics Control Center</h1>
        <p style={{ color: 'var(--text-muted)' }}>Overview of corporate-wide exit requests, sangh-wise attrition, and organizational health metrics.</p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
        <div className="glass" style={{ padding: '1.5rem', textAlign: 'center', borderLeft: '4px solid var(--primary-color)' }}>
          <div style={{ fontSize: '2.25rem', fontWeight: 700, color: 'var(--text-main)' }}>{exits?.length || 0}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 500 }}>Total Resignations</div>
        </div>
        <div className="glass" style={{ padding: '1.5rem', textAlign: 'center', borderLeft: '4px solid var(--warning)' }}>
          <div style={{ fontSize: '2.25rem', fontWeight: 700, color: 'var(--warning)' }}>{pendingCount}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 500 }}>Pending Review</div>
        </div>
        <div className="glass" style={{ padding: '1.5rem', textAlign: 'center', borderLeft: '4px solid var(--info)' }}>
          <div style={{ fontSize: '2.25rem', fontWeight: 700, color: 'var(--info)' }}>{approvedCount}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 500 }}>In Offboarding / Clearances</div>
        </div>
        <div className="glass" style={{ padding: '1.5rem', textAlign: 'center', borderLeft: '4px solid var(--secondary-color)' }}>
          <div style={{ fontSize: '2.25rem', fontWeight: 700, color: 'var(--secondary-color)' }}>{completedCount}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 500 }}>Fully Completed Exits</div>
        </div>
      </div>

      {/* Corporate Health Metrics (Exit Surveys) */}
      <div className="flex-col-mobile" style={{ display: 'flex', gap: '1.5rem' }}>
        <div className="glass w-full-mobile" style={{ flex: 1, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3>Culture & Sentiment Indicators</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-main)', padding: '1rem', borderRadius: '8px' }}>
              <div>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Work Culture Quality</span>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--secondary-color)' }}>
                  {analytics?.averageCulture || '5.0'} / 5.0
                </div>
              </div>
              <Smile size={32} style={{ color: 'var(--secondary-color)', opacity: 0.8 }} />
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-main)', padding: '1rem', borderRadius: '8px' }}>
              <div>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Leader Support Quality</span>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>
                  {analytics?.averageManager || '5.0'} / 5.0
                </div>
              </div>
              <Users size={32} style={{ color: 'var(--primary-color)', opacity: 0.8 }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-main)', padding: '1rem', borderRadius: '8px' }}>
              <div>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Rejoining Intention Rate</span>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--warning)' }}>
                  {analytics?.rejoinRates?.Yes ? Math.round((analytics.rejoinRates.Yes / analytics.totalExits) * 100) : 100}% Yes
                </div>
              </div>
              <Smile size={32} style={{ color: 'var(--warning)', opacity: 0.8 }} />
            </div>
          </div>
        </div>

        {/* Sentiment Distribution Polar chart */}
        <div className="glass w-full-mobile" style={{ flex: 1.5, padding: '2rem', height: '320px' }}>
          <h3>Feedback Sentiment Distribution</h3>
          {analyticsLoading ? <p>Loading sentiment...</p> : (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={getSentimentChartData()}>
                <PolarGrid stroke="rgba(0,0,0,0.1)" />
                <PolarAngleAxis dataKey="name" stroke="var(--text-muted)" />
                <PolarRadiusAxis stroke="rgba(0,0,0,0.1)" />
                <Radar name="Sentiment" dataKey="value" stroke="var(--primary-color)" fill="var(--primary-color)" fillOpacity={0.6} />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
        <div className="glass" style={{ padding: '2rem', height: '320px' }}>
          <h3 style={{ marginBottom: '1rem' }}>Attrition by Reason</h3>
          {exitsLoading ? <p>Loading Reasons...</p> : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={getReasonStats()}
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {getReasonStats().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'white' }} />
                <Legend formatter={(value) => <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="glass" style={{ padding: '2rem', height: '320px' }}>
          <h3 style={{ marginBottom: '1rem' }}>Exits by Sangh Code</h3>
          {exitsLoading ? <p>Loading Sangh Codes...</p> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={getDepartmentStats()}>
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip cursor={{fill: 'rgba(0,0,0,0.03)'}} contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-main)' }} />
                <Bar dataKey="exits" fill="var(--primary-color)" radius={[4, 4, 0, 0]}>
                  {getDepartmentStats().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Real exit interview detailed responses stream */}
      <div className="glass" style={{ padding: '2rem' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Clipboard size={22} style={{ color: 'var(--primary-color)' }} /> Exit Interview Feedback Stream
        </h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
          Detailed feedback, ratings and parsed AI sentiment analysis from employees completing exit procedures.
        </p>

        {feedbackList?.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No feedback submissions recorded yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {feedbackList?.map(item => {
              const isPositive = item.sentimentScore > 0.25;
              const isNegative = item.sentimentScore < -0.25;
              return (
                <div key={item.id} style={{ background: 'var(--bg-main)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                      <strong style={{ fontSize: '1.1rem' }}>{item.employeeName}</strong>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>• {item.department} Sangh</span>
                    </div>
                    
                    <span style={{ 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      gap: '0.25rem',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      backgroundColor: isPositive ? 'var(--success-light)' : isNegative ? 'var(--danger-light)' : 'var(--warning-light)',
                      color: isPositive ? 'var(--success)' : isNegative ? 'var(--danger)' : 'var(--warning)'
                    }}>
                      {isPositive ? <Smile size={14} /> : isNegative ? <Frown size={14} /> : <Meh size={14} />}
                      AI Sentiment: {isPositive ? 'Positive' : isNegative ? 'Negative' : 'Neutral'}
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', margin: '1rem 0', background: 'var(--bg-main)', padding: '0.75rem', borderRadius: '6px' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Reason for Resigning</span>
                      <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{item.reasonForLeaving}</div>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Culture Rating</span>
                      <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{item.workCultureRating} / 5</div>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Leader Support</span>
                      <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{item.managerSupportRating} / 5</div>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Rejoin Organization?</span>
                      <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{item.wouldRejoin}</div>
                    </div>
                  </div>

                  {item.improvements && (
                    <div style={{ fontSize: '0.9rem' }}>
                      <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Constructive Suggestions</span>
                      <p style={{ fontStyle: 'italic', marginTop: '0.25rem', borderLeft: '2px solid var(--primary-color)', paddingLeft: '0.5rem' }}>
                        "{item.improvements}"
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Resignation Requests */}
      <div className="glass" style={{ padding: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Active Offboarding Cases</h3>
        {exitsLoading ? <p>Loading cases...</p> : (
           <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
             {exits?.map(req => (
               <li key={req.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-main)', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '0.875rem' }}>
                 <div>
                   <strong>{req.employeeName}</strong>
                   <span style={{ color: 'var(--text-muted)', marginLeft: '0.5rem' }}>({req.department})</span>
                   <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>LWD: {req.lastWorkingDate ? new Date(req.lastWorkingDate).toLocaleDateString() : 'N/A'}</div>
                 </div>
                 <Link to={`/exits/${req.id}`} style={{ color: 'var(--primary-color)', fontWeight: 500 }}>
                   Manage Exit &rarr;
                 </Link>
               </li>
             ))}
           </ul>
        )}
      </div>
    </div>
  );
}
