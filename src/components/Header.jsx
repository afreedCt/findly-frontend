import React from "react";
import { Link, NavLink } from "react-router-dom";
import logoPic from "../assets/logo.jpg";

const Header = ({ onAboutClick, onContactClick }) => {
  const user = JSON.parse(sessionStorage.getItem("user"));
  return (
    <div>
      <nav className="navbar navbar-expand-lg site-nav" data-bs-theme="light">
        <div className="container-fluid">
          <a className="navbar-brand fs-3 fw-bold" href="/">
            <img
              src={logoPic}
              className="brand-mark me-2"
              alt="Findly"
            />
            <span>Findly</span>
          </a>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarColor01"
            aria-controls="navbarColor01"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse header" id="navbarColor01">
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <NavLink
                  to={"/"}
                  end
                  className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                >
                  Home
                </NavLink>
              </li>
              {!user && (
                <li className="nav-item">
                  <NavLink to={"/login"} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                    Login
                  </NavLink>
                </li>
              )}
              <li onClick={onContactClick} className="nav-item">
                <Link to={'/'} className="nav-link">Contact</Link>
              </li>
              <li onClick={onAboutClick} className="nav-item">
                <Link to={"/"} className="nav-link">
                  About{" "}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Header;
