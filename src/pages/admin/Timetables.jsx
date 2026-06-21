import { useState, useEffect } from 'react';
import { schedulesAPI, coursesAPI } from '../../services/api';

const Timetables = () => {
  const [timetables, setTimetables] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('create');
  const [currentSlot, setCurrentSlot] = useState(null);
  const [formData, setFormData] = useState({
    course_id: '',
    day: 'monday',
    start_time: '09:00',
    end_time: '11:00',
    room: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const [ttRes, coursesRes] = await Promise.all([
        schedulesAPI.getAll(),
        coursesAPI.getAll()
      ]);
      setTimetables(ttRes.data.data);
      setCourses(coursesRes.data.data);
    } catch (err) {
      setError('Failed to load timetable schedules.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, slot = null) => {
    setModalType(type);
    setCurrentSlot(slot);
    setError(null);
    setSuccess(null);

    if (type === 'edit' && slot) {
      setFormData({
        course_id: slot.course_id || '',
        day: slot.day,
        start_time: slot.start_time,
        end_time: slot.end_time,
        room: slot.room
      });
    } else {
      setFormData({
        course_id: courses[0]?.id || '',
        day: 'monday',
        start_time: '09:00',
        end_time: '11:00',
        room: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentSlot(null);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (modalType === 'create') {
        await schedulesAPI.create(formData);
        setSuccess('Schedule slot added successfully!');
      } else {
        await schedulesAPI.update(currentSlot.id, formData);
        setSuccess('Schedule slot updated successfully!');
      }
      handleCloseModal();
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    }
  };

  const handleDelete = async (id, courseName, day) => {
    if (window.confirm(`Are you sure you want to remove the slot for ${courseName} on ${day}?`)) {
      try {
        await schedulesAPI.delete(id);
        setSuccess('Schedule slot removed successfully!');
        loadData();
      } catch (err) {
        setError('Failed to remove schedule slot.');
      }
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Timetable Management</h1>
          <p>Organize university classrooms and course schedules</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal('create')}>
          📅 Add Schedule Slot
        </button>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Day</th>
              <th>Time Window</th>
              <th>Course Name</th>
              <th>Room</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {timetables.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No timetable schedule defined.</td>
              </tr>
            ) : (
              timetables.sort((a,b) => {
                const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
                return days.indexOf(a.day) - days.indexOf(b.day);
              }).map(slot => (
                <tr key={slot.id}>
                  <td style={{ fontWeight: 700, textTransform: 'capitalize', color: 'var(--primary)' }}>
                    {slot.day}
                  </td>
                  <td>
                    <span className="counter" style={{ color: '#fff' }}>
                      {slot.start_time} - {slot.end_time}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{slot.course_name} ({slot.course_code})</td>
                  <td><span className="badge badge-primary">{slot.room}</span></td>
                  <td>
                    <div className="actions-menu">
                      <button 
                        className="btn btn-secondary btn-sm" 
                        onClick={() => handleOpenModal('edit', slot)}
                      >
                        ✏️ Edit
                      </button>
                      <button 
                        className="btn btn-danger btn-sm" 
                        onClick={() => handleDelete(slot.id, slot.course_name, slot.day)}
                      >
                        🗑️ Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{modalType === 'create' ? 'Add Schedule Slot' : 'Edit Schedule Slot'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="course_id">Course</label>
                  <select 
                    id="course_id" 
                    name="course_id" 
                    className="form-select" 
                    value={formData.course_id} 
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Course</option>
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                    ))}
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="day">Day of Week</label>
                    <select 
                      id="day" 
                      name="day" 
                      className="form-select" 
                      value={formData.day} 
                      onChange={handleChange}
                      required
                    >
                      <option value="monday">Monday</option>
                      <option value="tuesday">Tuesday</option>
                      <option value="wednesday">Wednesday</option>
                      <option value="thursday">Thursday</option>
                      <option value="friday">Friday</option>
                      <option value="saturday">Saturday</option>
                      <option value="sunday">Sunday</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="room">Room / Lecture Hall</label>
                    <input 
                      type="text" 
                      id="room" 
                      name="room" 
                      className="form-control" 
                      value={formData.room} 
                      onChange={handleChange} 
                      placeholder="e.g. Science Hall 401"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="start_time">Start Time</label>
                    <input 
                      type="time" 
                      id="start_time" 
                      name="start_time" 
                      className="form-control" 
                      value={formData.start_time} 
                      onChange={handleChange} 
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="end_time">End Time</label>
                    <input 
                      type="time" 
                      id="end_time" 
                      name="end_time" 
                      className="form-control" 
                      value={formData.end_time} 
                      onChange={handleChange} 
                      required
                    />
                  </div>
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {modalType === 'create' ? 'Create Slot' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Timetables;
