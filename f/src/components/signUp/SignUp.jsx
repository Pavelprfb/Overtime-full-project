import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import { CreateContext } from '../../App';
import './SignUp.css';

export default function Signup() {
  const { backend } = useContext(CreateContext);
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  // পেজ লোড হলে cookies চেক করা
  useEffect(() => {
    const userData = Cookies.get('userData');
    if (userData) {
      navigate('/dashboard');
    }
  }, [navigate]);

  const handleChange = (e) => {
    let value = e.target.value;

    // username এবং password সবসময় lowercase এ সেট করা
    if (e.target.name === 'username' || e.target.name === 'password') {
      value = value.toLowerCase();
    }

    setFormData({
      ...formData,
      [e.target.name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${backend}/api/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username.toLowerCase(),
          password: formData.password.toLowerCase()
        })
      });

      const data = await res.json();

      if (res.ok) {
        // cookies এ data সেভ করা
        Cookies.set('userData', JSON.stringify(data.user), { expires: 7 }); // 7 দিন থাকবে
        navigate('/dashboard');
      }

      setMessage(data.message || 'Signup successful!');
    } catch (error) {
      console.error('Error:', error);
      setMessage('Signup failed.');
    }
  };

  return (
    <div className="signup-container-x1">
      <h2 className="signup-title-x1">Signup</h2>
      <form onSubmit={handleSubmit} className="signup-form-x1">
        <input
          type="text"
          name="username"
          placeholder="Enter username"
          value={formData.username}
          onChange={handleChange}
          required
          className="signup-input-x1"
        />
        <input
          type="password"
          name="password"
          placeholder="Enter password"
          value={formData.password}
          onChange={handleChange}
          required
          className="signup-input-x1"
        />
        <button type="submit" className="signup-button-x1">
          Signup
        </button>
      </form>
      {message && <p className="signup-message-x1">{message}</p>}
    </div>
  );
}