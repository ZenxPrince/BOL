export const CATEGORIES = [
  { id: 'pothole',     label: 'Pothole',      icon: '🕳️', color: '#fbbf24', bg: '#fbbf24' },
  { id: 'garbage',    label: 'Garbage',      icon: '🗑️', color: '#34d399', bg: '#34d399' },
  { id: 'streetlight',label: 'Streetlight',  icon: '💡', color: '#818cf8', bg: '#818cf8' },
  { id: 'water',      label: 'Water Supply', icon: '💧', color: '#38bdf8', bg: '#38bdf8' },
  { id: 'drainage',   label: 'Drainage',     icon: '🌊', color: 'var(--amber)', bg: 'var(--amber)' },
  { id: 'road',       label: 'Road Damage',  icon: '🛣️', color: '#f87171', bg: '#f87171' },
  { id: 'park',       label: 'Park/Garden',  icon: '🌳', color: '#4ade80', bg: '#4ade80' },
  { id: 'other',      label: 'Other',        icon: '⚠️', color: '#94a3b8', bg: '#94a3b8' },
];

export const STATUS_CONFIG = {
  'reported':    { label: 'Reported',    color: '#fbbf24', bg: '#fbbf24', dot: 'bg-amber-400'  },
  'in-progress': { label: 'In Progress', color: '#63b3ed', bg: '#63b3ed', dot: 'bg-blue-400'   },
  'resolved':    { label: 'Resolved',    color: '#4ade80', bg: '#4ade80', dot: 'bg-green-400'  },
  'rejected':    { label: 'Rejected',    color: '#f87171', bg: '#f87171', dot: 'bg-red-400'    },
};

export const getCategoryInfo = (id) => CATEGORIES.find(c => c.id === id) || CATEGORIES[7];

export const timeAgo = (dateStr) => {
  const seconds = Math.floor((new Date() - new Date(dateStr)) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

export const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
};
