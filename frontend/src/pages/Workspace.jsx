// frontend/src/pages/Workspace.jsx
import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react'
import { 
  ArrowLeft, Play, Lightbulb, Table as TableIcon, AlertCircle, CheckCircle2, Target, XCircle
} from 'lucide-react';
import useStore from '../store/useStore'

const Workspace = () => {
  const { id } = useParams();
  const { 
    currentAssignment, fetchAssignmentDetails, isLoading,
    sqlCode, setSqlCode, executeQuery, isExecuting,
    queryResult, queryError, isCorrect, hint, fetchHint, isHintLoading
  } = useStore();

  useEffect(() => {
    if (id) fetchAssignmentDetails(id);
  }, [id, fetchAssignmentDetails]);

  if (isLoading || !currentAssignment) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', color: '#a1a1aa' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div className="loader" style={{ border: '3px solid #27272a', borderTop: '3px solid #6366f1', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite' }} />
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          <p>Initializing Secure Workspace...</p>
        </div>
      </div>
    );
  }

  const renderTable = (rows, fallbackMessage) => {
    if (!rows || rows.length === 0) return <p style={{ color: '#a1a1aa' }}>{fallbackMessage || "No data available."}</p>;
    const headers = Object.keys(rows[0]);

    return (
      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {headers.map((header) => <td key={`${i}-${header}`}>{String(row[header])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Link 
        to="/" 
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#a1a1aa', textDecoration: 'none', marginBottom: '1.5rem', fontWeight: '500', transition: 'color 0.2s' }}
        onMouseOver={(e) => e.target.style.color = '#fafafa'}
        onMouseOut={(e) => e.target.style.color = '#a1a1aa'}
      >
        <ArrowLeft size={16} /> Back to Assignments
      </Link>

      <div className="workspace">
        {/* LEFT PANEL */}
        <div className="workspace__left">
          <div className="panel" style={{ flexShrink: 0 }}>
            <div className="panel__header">
              <span>{currentAssignment.title}</span>
              <span className={`assignment-card__badge assignment-card__badge--${currentAssignment.description.toLowerCase()}`}>
                {currentAssignment.description}
              </span>
            </div>
            <div className="panel__content">
              <h3 style={{ marginBottom: '0.5rem', fontSize: '0.85rem', textTransform: 'uppercase', color: '#a1a1aa', letterSpacing: '0.05em' }}>Task Requirement</h3>
              <p style={{ fontSize: '1.05rem', color: '#e4e4e7', lineHeight: '1.6' }}>{currentAssignment.question}</p>
            </div>
          </div>

          <div className="panel panel--grow">
            <div className="panel__header">
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <TableIcon size={16} /> Schema Explorer
              </span>
            </div>
            <div className="panel__content">
              {currentAssignment.sampleTables?.map((table, index) => (
                <div key={index} style={{ marginBottom: '2rem' }}>
                  <h4 style={{ marginBottom: '0.75rem', color: '#d4d4d8', display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.9rem' }}>
                    <span style={{ color: '#6366f1' }}>table</span> {table.tableName}
                  </h4>
                  {renderTable(table.rows)}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="workspace__right">
          <div className="panel" style={{ flexShrink: 0, height: '45%' }}>
            <div className="panel__header">
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.9rem' }}>query.sql</span>
              <div className="panel__actions">
                <button className="btn btn--hint" onClick={fetchHint} disabled={isHintLoading}>
                  <Lightbulb size={16} /> {isHintLoading ? 'Generating...' : 'Get AI Hint'}
                </button>
                <button className="btn btn--primary" onClick={executeQuery} disabled={isExecuting}>
                  <Play size={16} fill="currentColor" /> {isExecuting ? 'Running...' : 'Run Query'}
                </button>
              </div>
            </div>
            <div className="panel__content panel__content--no-pad" style={{ height: '100%', background: '#1e1e1e' }}>
              <Editor
                height="100%"
                defaultLanguage="sql"
                value={sqlCode}
                onChange={(value) => setSqlCode(value)}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  fontFamily: 'JetBrains Mono, monospace',
                  padding: { top: 16, bottom: 16 },
                  scrollBeyondLastLine: false,
                  overviewRulerLanes: 0,
                  hideCursorInOverviewRuler: true,
                  scrollbar: { vertical: 'hidden' },
                }}
              />
            </div>
          </div>

          {/* BOTTOM SPLIT AREA (50/50 Layout) */}
          <div style={{ display: 'flex', gap: '1.5rem', flexGrow: 1, minHeight: 0, flexWrap: 'wrap' }}>
            
            {/* Console Output Panel */}
            <div className="panel" style={{ flex: '1 1 0%', minWidth: '320px' }}>
              <div className="panel__header">
                <span>Console Output</span>
              </div>
              <div className="panel__content">
                {hint && (
                  <div className="alert alert--hint">
                    <Lightbulb size={20} style={{ flexShrink: 0, marginTop: '2px' }}/>
                    <div>
                      <strong style={{ display: 'block', marginBottom: '4px' }}>AI Tutor Hint:</strong>
                      <p style={{ whiteSpace: 'pre-wrap' }}>{hint}</p>
                    </div>
                  </div>
                )}

                {queryError && (
                  <div className="alert alert--error">
                    <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }}/>
                    <div>
                      <strong style={{ display: 'block', marginBottom: '4px' }}>PostgreSQL Error:</strong>
                      <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem', whiteSpace: 'pre-wrap' }}>{queryError}</p>
                    </div>
                  </div>
                )}

                {queryResult && (
                  <div>
                    <div style={{ 
                      display: 'flex', alignItems: 'center', gap: '0.5rem', 
                      color: isCorrect ? '#34d399' : '#fbbf24', // Green if correct, Yellow if wrong
                      marginBottom: '1.25rem', fontWeight: '500', fontSize: '0.95rem' 
                    }}>
                      {isCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                      {isCorrect 
                        ? `Execution Successful: Perfect Match! (${queryResult.length} rows)` 
                        : `Output Incorrect: Results don't match the expected output. (${queryResult.length} rows)`
                      }
                    </div>
                    {renderTable(queryResult, "Query returned 0 rows.")}
                  </div>
                )}

                {!queryResult && !queryError && !hint && (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#52525b', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.9rem', textAlign: 'center' }}>
                    -&gt; Awaiting query execution...
                  </div>
                )}
              </div>
            </div>

            {/* Expected Output Panel */}
            <div className="panel" style={{ flex: '1 1 0%', minWidth: '320px' }}>
              <div className="panel__header">
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Target size={16} /> Expected Output Format
                </span>
              </div>
              <div className="panel__content">
                {renderTable(currentAssignment.expectedOutput?.value, "No expected output provided for this task.")}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Workspace;