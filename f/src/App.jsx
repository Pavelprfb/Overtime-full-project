import { createContext, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';

export const CreateContext = createContext();

export default function App() {
  const backend = 'https://overtime-backend-v2.onrender.com';
  const navigate = useNavigate();

  // প্রথম render এর পর navigate করাবে
  useEffect(() => {
    navigate('/dashboard');
  }, [navigate]);

  return (
    <div>
      <CreateContext.Provider value={{ backend }}>
        {/* Routes render হবে */}
        <Outlet />
      </CreateContext.Provider>
    </div>
  );
}