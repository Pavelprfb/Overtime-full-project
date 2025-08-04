import { useEffect, useState, useContext } from 'react';
import { useNavigate, Link, Outlet } from 'react-router-dom';
import Cookies from 'js-cookie';
import { CreateContext } from '../../App';
import './Dashboard.css';

export default function Dashboard() {
  const { backend } = useContext(CreateContext);
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [allData, setAllData] = useState([]);
  const [displayData, setDisplayData] = useState([]);
  const [searchDate, setSearchDate] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ _id: '', username: '', date: '', inTime: '', outTime: '' });

  // লগইন চেক
  useEffect(() => {
    const userData = Cookies.get('userData');
    if (!userData) {
      navigate('/login');
    } else {
      setUser(JSON.parse(userData));
    }
  }, [navigate]);

  // ডাটা ফেচ
  // ডাটা ফেচ (শুধু username)
  useEffect(() => {
    if (user) {
      fetch(`${backend}/api/all-data?username=${encodeURIComponent(user.username)}`)
        .then(res => res.json())
        .then(data => {
          // Current month filter frontend থেকে
          const currentMonth = new Date().getMonth() + 1;
          const filtered = data.filter(item => {
            const itemMonth = parseInt(item.date.split('-')[1], 10);
            return itemMonth === currentMonth;
          });
          const sorted = filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
          setAllData(sorted);
          setDisplayData(sorted);
        })
        .catch(err => console.error('Fetch error:', err));
    }
  }, [user, backend]);

  // Search
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchDate) {
      const filtered = allData.filter(item => item.date === searchDate);
      setDisplayData(filtered);
    }
  };

  // Update Form Open
  const handleUpdateClick = (item) => {
    setFormData(item);
    setShowForm(true);
  };

  // Form Change
  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit Update
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      const { _id, username, date, inTime, outTime } = formData;
      const res = await fetch(`${backend}/api/data-update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id, username, date, inTime, outTime })
      });
      const result = await res.json();
      alert(result.message);

      // লোকাল ডাটা আপডেট
      setDisplayData(prev =>
        prev.map(d => (d._id === formData._id ? formData : d))
      );

      setShowForm(false);
    } catch (err) {
      console.error('Update error:', err);
    }
  };

  const handleLogout = () => {
    Cookies.remove('userData');
    navigate('/login');
  };
  
  // Delete Function
const handleDelete = async (id) => {
  const confirmDelete = window.confirm("আপনি কি নিশ্চিত এই ডাটা ডিলিট করতে চান?");
  if (!confirmDelete) return;

  try {
    const res = await fetch(`${backend}/api/data-delete/${id}`, {
      method: 'DELETE'
    });
    const result = await res.json();
    alert(result.message);

    // লোকাল ডাটা থেকে ডিলিট
    setDisplayData(prev => prev.filter(d => d._id !== id));
  } catch (err) {
    console.error('Delete error:', err);
  }
};
  // মোট ঘন্টা - ৫ এর ফলাফল হিসাব
  const totalHoursMinusFive = displayData.reduce((sum, item) => {
    if (!item.outTime) return sum;
    const hour = parseInt(item.outTime.split(':')[0], 10); // শুধু ঘন্টা নিলাম
    return sum + (hour - 5);
  }, 0);
  if (!user) return null;

  return (
    <div className="dashboard-container-d1">
      <h2 className="dashboard-title-d1">Welcome, {user.username}!</h2>
      <button onClick={handleLogout} className="dashboard-logout-d1">Logout</button>
      <Link className={`LinkButton`} to={`/insert`}>Data Insert</Link>

      {/* Date Search */}
      <form onSubmit={handleSearch} className="filter-section-d1">
        <input
          type="date"
          value={searchDate}
          onChange={(e) => setSearchDate(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {/* Data Table */}
      <div className={`tablePerent`}>
        <table className="data-table-d1">
          <thead>
            <tr>
              <th>Date</th>
              <th>In Time</th>
              <th>Out Time</th>
              <th>Action</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {displayData.map(item => (
              <tr key={item._id} className={searchDate && item.date === searchDate ? 'highlight-d1' : ''}>
                <td>{item.date}</td>
                <td>{item.inTime}</td>
                <td>{item.outTime}</td>
                <td>
                  <button onClick={() => handleUpdateClick(item)}>Update</button>
                </td>
                <td>
                  <button
                    onClick={() => handleDelete(item._id)}
                    style={{ backgroundColor: 'red', marginLeft: '5px', color: 'white' }}
                  >
                    Delete
                  </button>
                </td>
                
              </tr>
            ))}
          </tbody>
        </table>
        {/* Table এর নিচে */}
      </div>
        <div style={{ marginTop: '15px', fontWeight: 'bold' }}>
          Total Overtime: <mark>{totalHoursMinusFive}</mark> Hours
        </div>

      {/* Popup Update Form */}
      {showForm && (
        <div className="modal-d1">
          <div className="modal-content-d1">
            <h3>Update Data</h3>
            <form onSubmit={handleFormSubmit}>
              <input type="hidden" name="_id" value={formData._id} />
              <input type="text" name="username" value={formData.username} readOnly />
              <input type="date" name="date" value={formData.date} onChange={handleFormChange} required />
              <input type="text" name="inTime" value={formData.inTime} onChange={handleFormChange} required />
              <input type="text" name="outTime" value={formData.outTime} onChange={handleFormChange} required />
              <div className="modal-buttons-d1">
                <button type="submit">Save</button>
                <button type="button" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Outlet />
    </div>
  );
}