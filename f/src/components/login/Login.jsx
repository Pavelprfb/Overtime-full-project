import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import { CreateContext } from '../../App';
import './Login.css';

export default function Login() {
  const { backend } = useContext(CreateContext);
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  // Cookies চেক করা
  useEffect(() => {
    const userData = Cookies.get('userData');
    if (userData) {
      navigate('/dashboard');
    }
  }, [navigate]);

  const handleChange = (e) => {
    let value = e.target.value;

    // username বা password auto lowercase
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
      const res = await fetch(`${backend}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username.toLowerCase(),
          password: formData.password.toLowerCase()
        })
      });

      const data = await res.json();

      if (res.ok) {
        Cookies.set('userData', JSON.stringify(data.user), { expires: 7 });
        navigate('/dashboard');
      }

      setMessage(data.message || 'Login successful!');
    } catch (error) {
      console.error('Error:', error);
      setMessage('Login failed.');
    }
  };

  return (
    <div className="login-container-l1">
      <h2 className="login-title-l1">Login</h2>
      <form onSubmit={handleSubmit} className="login-form-l1">
        <input
          type="text"
          name="username"
          placeholder="Enter username"
          value={formData.username}
          onChange={handleChange}
          required
          className="login-input-l1"
        />
        <input
          type="password"
          name="password"
          placeholder="Enter password"
          value={formData.password}
          onChange={handleChange}
          required
          className="login-input-l1"
        />
        <button type="submit" className="login-button-l1">
          Login
        </button>
      </form>
      {message && <p className="login-message-l1">{message}</p>}
    </div>
  );
}