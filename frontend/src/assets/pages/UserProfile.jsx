import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';

const UserAccountSettings = () => {
  const token = localStorage.getItem('access_token');
  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  // استیت اطلاعات کاربری
  const [userData, setUserData] = useState({
    first_name: '',
    last_name: '',
    email: '',
  });
  const [infoMessage, setInfoMessage] = useState('');

  // استیت تغییر رمز عبور
  const [passwords, setPasswords] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [passMessage, setPassMessage] = useState('');

  // دریافت اطلاعات فعلی کاربر هنگام لود صفحه
  useEffect(() => {
    axios.get('http://127.0.0.1:8000/api/update/', { headers })
      .then((res) => {
        setUserData({
          first_name: res.data.first_name || '',
          last_name: res.data.last_name || '',
          email: res.data.email || '',
        });
      })
      .catch((err) => console.error('خطا در دریافت اطلاعات:', err));
  }, [headers]);

  // ثبت تغییرات نام، نام خانوادگی و ایمیل
  const handleInfoSubmit = async (e) => {
    e.preventDefault();
    setInfoMessage('');
    try {
      await axios.patch('http://127.0.0.1:8000/api/update/', userData, { headers });
      setInfoMessage('اطلاعات کاربری با موفقیت به‌روزرسانی شد.');
    } catch (error) {
      const errMsg = error.response?.data?.email?.[0] || 'خطا در به‌روزرسانی اطلاعات.';
      setInfoMessage(errMsg);
    }
  };

  // ثبت رمز عبور جدید
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPassMessage('');

    if (passwords.new_password !== passwords.confirm_password) {
      setPassMessage('رمز عبور جدید و تکرار آن مطابقت ندارند.');
      return;
    }

    try {
      await axios.put(
        'http://127.0.0.1:8000/api/change-password/',
        {
          old_password: passwords.old_password,
          new_password: passwords.new_password,
        },
        { headers }
      );
      setPassMessage('رمز عبور با موفقیت تغییر کرد.');
      setPasswords({ old_password: '', new_password: '', confirm_password: '' });
    } catch (error) {
      const errData = error.response?.data;
      const errMsg = errData?.old_password?.[0] || errData?.new_password?.[0] || 'خطا در تغییر رمز عبور.';
      setPassMessage(errMsg);
    }
  };

  return (
    <div style={{ maxWidth: '450px', margin: '0 auto', direction: 'rtl' }}>
      {/* فرم اول: ویرایش اطلاعات */}
      <h2>ویرایش اطلاعات کاربری</h2>
      {infoMessage && <p>{infoMessage}</p>}
      <form onSubmit={handleInfoSubmit}>
        <div>
          <label>نام:</label>
          <input
            type="text"
            value={userData.first_name}
            onChange={(e) => setUserData({ ...userData, first_name: e.target.value })}
          />
        </div>
        <div>
          <label>نام خانوادگی:</label>
          <input
            type="text"
            value={userData.last_name}
            onChange={(e) => setUserData({ ...userData, last_name: e.target.value })}
          />
        </div>
        <div>
          <label>ایمیل:</label>
          <input
            type="email"
            value={userData.email}
            onChange={(e) => setUserData({ ...userData, email: e.target.value })}
          />
        </div>
        <button type="submit">ذخیره اطلاعات</button>
      </form>

      <hr style={{ margin: '30px 0' }} />

      {/* فرم دوم: تغییر رمز عبور */}
      <h2>تغییر رمز عبور</h2>
      {passMessage && <p>{passMessage}</p>}
      <form onSubmit={handlePasswordSubmit}>
        <div>
          <label>رمز عبور فعلی:</label>
          <input
            type="password"
            required
            value={passwords.old_password}
            onChange={(e) => setPasswords({ ...passwords, old_password: e.target.value })}
          />
        </div>
        <div>
          <label>رمز عبور جدید:</label>
          <input
            type="password"
            required
            value={passwords.new_password}
            onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
          />
        </div>
        <div>
          <label>تکرار رمز عبور جدید:</label>
          <input
            type="password"
            required
            value={passwords.confirm_password}
            onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })}
          />
        </div>
        <button type="submit">تغییر رمز عبور</button>
      </form>
    </div>
  );
};

export default UserAccountSettings;
