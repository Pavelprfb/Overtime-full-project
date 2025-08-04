import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import { CreateContext } from '../../App';
import './DataInsert.css';

export default function DataInsert() {
  const { backend } = useContext(CreateContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    date: '',
    inTime: '08:00 AM',
    outTime: ''
  });

  useEffect(() => {
    const userData = Cookies.get('userData');
    if (!userData) {
      navigate('/login');
      return;
    }

    const user = JSON.parse(userData);
    const now = new Date();
    const currentTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setFormData({
      username: user.username,
      date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
      inTime: '08:00 AM',
      outTime: currentTime
    });
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${backend}/api/insert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      alert(data.message);

      if (res.ok) {
        navigate('/dashboard'); // সফল হলে রিডাইরেক্ট
      }
    } catch (error) {
      console.error('Insert error:', error);
      alert('Data insert failed.');
    }
  };

  return (
    <div className="datainsert-container-di1">
      <h2 className="datainsert-title-di1">Insert Data</h2>
      <form onSubmit={handleSubmit} className="datainsert-form-di1">
        <input
          type="text"
          name="username"
          value={formData.username}
          readOnly
          className="datainsert-input-di1"
        />
        <input
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          required
          className="datainsert-input-di1"
        />
        <input
          type="text"
          name="inTime"
          value={formData.inTime}
          onChange={handleChange}
          required
          className="datainsert-input-di1"
        />
        <input
          type="text"
          name="outTime"
          value={formData.outTime}
          onChange={handleChange}
          required
          className="datainsert-input-di1"
        />
        <button type="submit" className="datainsert-button-di1">Submit</button>
      </form>
    </div>
  );
}