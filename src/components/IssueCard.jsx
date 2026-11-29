import { Link } from 'react-router-dom';
import { MapPin, ArrowUp, MessageSquare, Clock } from 'lucide-react';
import { getCategoryInfo, STATUS_CONFIG, timeAgo } from '../utils/helpers';
import { useApp } from '../context/AppContext';

export default function IssueCard({ issue }) {
  const { upvoteIssue, user } = useApp();
  const cat    = getCategoryInfo(issue.category);
  const status = STATUS_CONFIG[issue.status] || STATUS_CONFIG['reported'];

  return (
    <div className="card-hover group">
      {/* Category accent — 2px left bar, not a gradient blob */}
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 2, background: cat.color, borderRadius: '20px 0 0 20px' }} />

      <div className="p-5 pl-6">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-display font-semibold"
              style={{ background: 'var(--surface-3)', color: 'var(--text-2)', border: '1px solid var(--border-dim)' }}>
              <span>{cat.icon}</span> {cat.label}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-semibold"
              style={{ color: status.color, background: `${status.color}14`, border: `1px solid ${status.color}28` }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: status.color }} />
              {status.label}
            </span>
          </div>
        </div>

        <Link to={`/issue/${issue.id}`}>
          <h3 className="font-display font-bold text-sm mb-2 leading-snug line-clamp-2 transition-colors"
            style={{ color: 'var(--text-1)' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--amber)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-1)'}>
            {issue.title}
          </h3>
        </Link>

        <div className="flex items-center gap-1 text-xs mb-4" style={{ color: 'var(--text-3)', fontFamily: 'DM Sans, sans-serif' }}>
          <MapPin size={11} className="flex-shrink-0" />
          <span className="truncate">{issue.location?.address || 'Location not specified'}</span>
        </div>

        <div className="flex items-center justify-between pt-3" style={{ borderTop: '1px solid var(--border-dim)' }}>
          <div className="flex items-center gap-3">
            <button onClick={e => { e.preventDefault(); if (user) upvoteIssue(issue.id); }}
              className="flex items-center gap-1 text-xs font-semibold transition-colors"
              style={{ color: 'var(--text-3)' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--amber)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}>
              <ArrowUp size={12} /> {issue.upvotes}
            </button>
            <Link to={`/issue/${issue.id}`}
              className="flex items-center gap-1 text-xs font-semibold transition-colors"
              style={{ color: 'var(--text-3)' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--text-2)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}>
              <MessageSquare size={12} /> {issue.comments?.length || 0}
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{ background: 'var(--amber)', color: '#0a0a0a' }}>
              {issue.reporterName?.charAt(0) || '?'}
            </div>
            <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-3)', fontFamily: 'DM Sans, sans-serif' }}>
              <Clock size={10} /> {timeAgo(issue.createdAt)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
