import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/login/', {
        username: username,
        password: password,
      });

      // ذخیره توکن‌های دریافتی در مرورگر
      localStorage.setItem('access_token', response.data.access);
      localStorage.setItem('refresh_token', response.data.refresh);

      // تنظیم هدر پیش‌فرض برای درخواست‌های بعدی
      axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.access}`;

      // هدایت به صفحه پروفایل کاربر
      navigate('/UserProfile');
    } catch (requestError) {
      if (axios.isAxiosError(requestError) && requestError.response?.status === 401) {
        setError('نام کاربری یا رمز عبور اشتباه است.');
      } else {
        setError('ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', direction: 'rtl' }}>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <h4 style={{textAlign: 'center'}}>ورود کاربر</h4>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            placeholder='نام کاربری'
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            placeholder='رمز عبور'
          />
        </div>

        {error && <p style={{ color: 'red' }}>{error}</p>}

        <button 
          type="submit" 
          disabled={loading}
          style={{ width: '100%', padding: '10px', cursor: 'pointer' }}
        >
          {loading ? 'در حال بررسی...' : 'ورود'}
        </button>
      </form>
    </div>
  );
};

export default Login;
