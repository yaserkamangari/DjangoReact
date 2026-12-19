import { useEffect, useState } from 'react';
import { Outlet, Link } from 'react-router-dom';

export default function Layout() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(localStorage.getItem('access_token'))
  );

  useEffect(() => {
    const updateLoginStatus = () => {
      setIsLoggedIn(Boolean(localStorage.getItem('access_token')));
    };

    updateLoginStatus();
    window.addEventListener('storage', updateLoginStatus);
    const loginStatusTimer = window.setInterval(updateLoginStatus, 500);

    return () => {
      window.removeEventListener('storage', updateLoginStatus);
      window.clearInterval(loginStatusTimer);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setIsLoggedIn(false);
    window.location.href = '/';
  };

  return (
    <main>
        <div id="main-wrapper"> 
        
        <header id="header" className="sticky-top-slide"> 
            <nav className="primary-menu navbar navbar-expand-lg text-uppercase navbar-line-under-text font-weight-600">
            <div className="container position-relative">
                <div className="col-auto col-lg-2 d-inline-flex pl-lg-0"> 
                <a className="logo" href="/" title="RayanPoshtiban"> <img src="/images/Logo.png" alt="RayamPoshtiban"/> </a> 
                </div>
                <div className="col col-lg-8 navbar-accordion px-0">
                <button className="navbar-toggler ml-auto" type="button" data-toggle="collapse" data-target="#header-nav"><span></span><span></span><span></span></button>
                <div id="header-nav" className="collapse navbar-collapse justify-content-center">
                    <ul className="navbar-nav">
                        <li className="nav-item"><Link className="nav-link smooth-scroll" to="/">صفحهٔ اصلی</Link></li>
                        {isLoggedIn ? (
                        <>
                        <li className="nav-item"><Link className="nav-link smooth-scroll" to="/login" onClick={handleLogout}>خروج</Link></li>
                        <li className="nav-item"><Link className="nav-link smooth-scroll" to="/userprofile"> ویرایش کاربر</Link></li>
                        <li className="nav-item"><Link className="nav-link smooth-scroll" to="/usercoursefile">دریافت جزوه و سوال</Link></li>
                        <li className="nav-item"><Link className="nav-link smooth-scroll" to="/userquizzes">نمونه آزمون</Link></li>
                        </>
                        ) : (
                        <li className="nav-item"><Link className="nav-link smooth-scroll" to="/login"> ورود کاربر</Link></li>
                        )}
                    </ul>
                </div>
                </div>
            </div>
            </nav>
        </header>
        <div id="content" role="main"> 

        <Outlet />

        </div>
        <footer id="footer" className="section bg-dark text-white">
            <div className="container">
            <div className="row">
                <div className="col-lg-6 wow fadeInUp">
                <p className="mb-0 text-center text-lg-right">طراحی شده توسط <a className="btn-link font-weight-600" href="https://rayan-poshtiban.ir/"> RayanPoshtiban </a> </p>
                </div>
            </div>
            </div>
        </footer>

        </div>

        <a id="back-to-top" className="rounded-circle" data-toggle="tooltip" title="Back to Top" href="javascript:void(0)"><i className="fas fa-arrow-up"></i></a> 
    </main>
 
  );
}