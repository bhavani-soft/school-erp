import React, { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error("ErrorBoundary caught an active runtime crash:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '80vh',
          padding: '2rem',
          color: 'white'
        }}>
          <div className="glass-card" style={{
            maxWidth: '550px',
            width: '100%',
            padding: '2.5rem',
            borderRadius: 'var(--radius-lg)',
            borderLeft: '4px solid var(--danger)',
            background: 'rgba(30, 41, 59, 0.4)',
            backdropFilter: 'blur(16px)',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{
                background: 'rgba(239, 68, 68, 0.15)',
                color: 'var(--danger)',
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)'
              }}>
                <AlertTriangle size={32} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0 }}>Something went wrong</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>A rendering crash was caught successfully</span>
              </div>
            </div>

            <p className="text-secondary" style={{ fontSize: '0.875rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
              The application encountered an unexpected runtime error. We have safely isolated the crash to prevent the entire portal from failing.
            </p>

            {/* Error Message Details */}
            {this.state.error && (
              <div style={{
                background: 'rgba(0,0,0,0.2)',
                border: '1px solid rgba(255,255,255,0.05)',
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '1.5rem',
                fontSize: '0.8rem',
                fontFamily: 'monospace',
                overflowX: 'auto',
                color: 'var(--text-secondary)'
              }}>
                <strong>Error:</strong> {this.state.error.toString()}
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button onClick={this.handleReload} className="btn btn-primary" style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
                <RefreshCw size={14} />
                <span>Reload Portal</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
