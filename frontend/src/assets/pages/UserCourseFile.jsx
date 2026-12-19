import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const UserCourseFile = () => {
  const [token] = useState(() => localStorage.getItem('access_token'));
  const [courses, setCourses] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;

    let isMounted = true;

    axios.get('http://127.0.0.1:8000/api/files/', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(({ data }) => {
        if (!isMounted) return;
        setCourses(data.courses);
        setFiles(data.files);
      })
      .catch((requestError) => {
        if (!isMounted) return;
        setError(
          requestError.response?.status === 401
            ? 'نشست شما منقضی شده است. دوباره وارد شوید.'
            : 'دریافت دوره‌ها و فایل‌ها با خطا روبه‌رو شد.'
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  const pageError = token
    ? error
    : 'برای مشاهده دوره‌ها ابتدا وارد حساب کاربری خود شوید.';

  return (
    <section className="section bg-light" style={{ direction: 'rtl' }}>
      <div className="container">
        <h1 className="text-center mb-5">دوره‌ها و فایل‌های آموزشی من</h1>

        {loading && <p role="status" className="text-center">در حال دریافت اطلاعات...</p>}

        {pageError && (
          <div role="alert" className="text-center">
            <p>{pageError}</p>
            <Link to="/login">ورود به حساب کاربری</Link>
          </div>
        )}

        {!loading && !pageError && courses.length === 0 && (
          <p className="text-center">هنوز در هیچ دوره‌ای ثبت‌نام نکرده‌اید.</p>
        )}

        {!loading && !pageError && courses.length > 0 && (
          <div className="row">
            {courses.map((course) => {
              const courseFiles = files.filter(
                (file) => file.course_name === course.course_name
              );

              return (
                <div className="col-md-6 mb-4" key={course.course_name}>
                  <article className="h-100 p-4 bg-white border rounded">
                    <h2 className="h4">{course.course_name}</h2>
                    {courseFiles.length > 0 ? (
                      <ul className="mb-0">
                        {courseFiles.map((file) => (
                          <li key={file.file_code} className="mb-2">
                            {file.file ? (
                              <a href={file.file} target="_blank" rel="noreferrer">
                                {file.title}
                              </a>
                            ) : (
                              file.title
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mb-0">برای این دوره هنوز فایلی ثبت نشده است.</p>
                    )}
                  </article>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default UserCourseFile;
