import './Loading.css';

export default function Loading({ message = 'Loading nutrition data...', variant = 'spinner', count = 6 }) {
  if (variant === 'cards') {
    return (
      <div className="loading-skeleton-grid" aria-busy="true" aria-label={message}>
        {Array.from({ length: count }).map((_, index) => (
          <div key={index} className="loading-skeleton-card">
            <div className="skeleton loading-skeleton-media" />
            <div className="loading-skeleton-lines">
              <div className="skeleton" style={{ height: '20px', width: '70%' }} />
              <div className="skeleton" style={{ height: '14px', width: '45%' }} />
              <div className="skeleton" style={{ height: '48px', width: '100%', marginTop: '6px' }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="loading-wrap" role="status" aria-live="polite">
      <div className="loading-spinner" />
      <span>{message}</span>
    </div>
  );
}

