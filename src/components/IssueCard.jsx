import { Link } from 'react-router-dom';
import { MapPin, ArrowUp, MessageSquare, Clock } from 'lucide-react';
import { getCategoryInfo, STATUS_CONFIG, timeAgo } from '../utils/helpers';
import { useApp } from '../context/AppContext';

export default function IssueCard({ issue, compact = false }) {
  const { upvoteIssue, user } = useApp();
  const cat = getCategoryInfo(issue.category);
  const status = STATUS_CONFIG[issue.status] || STATUS_CONFIG['reported'];

  return (
    <div className="card-hover group">
      {/* Category color accent bar */}
      <div className="h-0.5 w-full" style={{ background: `linear-gradient(90deg, ${cat.color}, transparent)` }} />

      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-display font-semibold"
              style={{ background: cat.color + '18', color: cat.color, border: `1px solid ${cat.color}30` }}>
              <span>{cat.icon}</span> {cat.label}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-display font-semibold"
              style={{ background: status.bg + '22', color: status.color, border: `1px solid ${status.color}35` }}>
              <span className={`w-1.5 h-1.5 rounded-full`} style={{ background: status.color }} />
              {status.label}
            </span>
          </div>
        </div>

        <Link to={`/issue/${issue.id}`}>
          <h3 className="font-display font-bold text-sm mb-2 leading-tight line-clamp-2 transition-colors"
            style={{ color: '#f0eeff' }}
            onMouseEnter={e => e.currentTarget.style.color='#a78bfa'}
            onMouseLeave={e => e.currentTarget.style.color='#f0eeff'}>
            {issue.title}
          </h3>
        </Link>

        {!compact && (
          <p className="text-sm font-body line-clamp-2 mb-4 leading-relaxed" style={{ color: 'rgba(240,238,255,0.4)' }}>
            {issue.description}
          </p>
        )}

        <div className="flex items-center gap-1 text-xs mb-4" style={{ color: 'rgba(240,238,255,0.3)' }}>
          <MapPin size={11} className="flex-shrink-0" />
          <span className="truncate">{issue.location?.address || 'Location not specified'}</span>
        </div>

        <div className="flex items-center justify-between pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="flex items-center gap-3">
            <button
              onClick={(e) => { e.preventDefault(); if (user) upvoteIssue(issue.id); }}
              className="flex items-center gap-1.5 text-xs font-semibold transition-colors"
              style={{ color: 'rgba(240,238,255,0.35)' }}
              onMouseEnter={e => e.currentTarget.style.color='#a78bfa'}
              onMouseLeave={e => e.currentTarget.style.color='rgba(240,238,255,0.35)'}
            >
              <ArrowUp size={13} />
              <span>{issue.upvotes}</span>
            </button>
            <Link to={`/issue/${issue.id}`}
              className="flex items-center gap-1.5 text-xs font-semibold transition-colors"
              style={{ color: 'rgba(240,238,255,0.35)' }}
              onMouseEnter={e => e.currentTarget.style.color='rgba(240,238,255,0.65)'}
              onMouseLeave={e => e.currentTarget.style.color='rgba(240,238,255,0.35)'}>
              <MessageSquare size={13} />
              <span>{issue.comments?.length || 0}</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full text-white text-xs font-display font-bold flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg,#7C6EFF,#c084fc)' }}>
              {issue.reporterName?.charAt(0) || '?'}
            </div>
            <div className="flex items-center gap-1 text-xs" style={{ color: 'rgba(240,238,255,0.25)' }}>
              <Clock size={10} />
              <span>{timeAgo(issue.createdAt)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
