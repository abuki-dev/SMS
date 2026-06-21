import { useState, useEffect } from 'react';
import { schedulesAPI } from '../../services/api';

const StudentSchedule = () => {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadSchedule();
  }, []);

  const loadSchedule = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await schedulesAPI.getMySchedule();
      setSchedule(res.data.data);
    } catch (err) {
      setError('Failed to fetch schedule.');
    } finally {
      setLoading(false);
    }
  };

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
  const timeSlots = ['09:00', '11:00', '14:00'];

  const getSlotCourse = (day, time) => {
    return schedule.find(s => s.day === day && s.start_time === time);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading schedule...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Schedule</h1>
          <p>View your weekly lectures, lab times, and classroom venues</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="timetable-grid" style={{ marginTop: '1rem' }}>
        {/* Top Header Row */}
        <div className="timetable-header">Time</div>
        {days.map(day => (
          <div key={day} className="timetable-header" style={{ textTransform: 'capitalize' }}>
            {day}
          </div>
        ))}

        {/* Time Rows */}
        {timeSlots.map(time => {
          const startHour = parseInt(time.split(':')[0]);
          const endHourStr = `${startHour + 2}:00`.padStart(5, '0');
          const timeLabel = `${time} - ${endHourStr}`;

          return (
            <React.Fragment key={time}>
              <div className="timetable-time-col">
                {timeLabel}
              </div>
              {days.map(day => {
                const slot = getSlotCourse(day, time);
                return (
                  <div key={`${day}_${time}`} className="timetable-cell">
                    {slot ? (
                      <div className="timetable-slot-card" style={{ backgroundColor: 'rgba(99, 102, 241, 0.12)' }}>
                        <span className="timetable-slot-subject">
                          {slot.course_code}
                        </span>
                        <div style={{ fontWeight: 600, fontSize: '0.7rem', color: '#fff', margin: '0.15rem 0' }}>
                          {slot.course_name}
                        </div>
                        <span className="timetable-slot-meta">
                          📍 {slot.room}
                        </span>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: 'auto' }}>-</span>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

import React from 'react';
export default StudentSchedule;
