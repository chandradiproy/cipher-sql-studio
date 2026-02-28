import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PlayCircle, DatabaseZap } from 'lucide-react'
import useStore from '../store/useStore'

const Home = () => {
  const { assignments, fetchAssignments, isLoading } = useStore();

  useEffect(() => {
    fetchAssignments()
  }, [fetchAssignments]);

  if (isLoading) {
    return <div style={{ textAlign: 'center', padding: '2rem' }}>Loading assignments...</div>
  }

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <DatabaseZap size={28} /> SQL Practice Assignments
        </h1>
        <p style={{ color: '#666' }}>Select an assignment below to enter the SQL sandbox and test your skills.</p>
      </div>

      <div className="assignment-grid">
        {assignments.map((assignment) => (
          <Link 
            to={`/workspace/${assignment._id}`} 
            key={assignment._id} 
            className="assignment-card"
          >
            <div className="assignment-card__header">
              <h2 className="assignment-card__title">{assignment.title}</h2>
              <span className={`assignment-card__badge assignment-card__badge--${assignment.description.toLowerCase()}`}>
                {assignment.description}
              </span>
            </div>
            
            <p className="assignment-card__desc">{assignment.question}</p>
            
            <div className="assignment-card__footer">
              <PlayCircle size={18} />
              Attempt Challenge
            </div>
          </Link>
        ))}
        
        {assignments.length === 0 && !isLoading && (
          <p>No assignments found. Please run the backend seed script.</p>
        )}
      </div>
    </div>
  );
};

export default Home;