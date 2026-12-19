import React from "react";
import logoPic from "../assets/logo.jpg";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="footer-panel row g-4">
        <div className="col-md-6">
          <h2 className="text-light mb-3">
            <img
              className="brand-mark me-2"
              src={logoPic}
              alt=""
            />{" "}
            Findly
          </h2>
          <p className="mb-0" style={{ color: "rgba(255,255,255,.7)", lineHeight: 1.7 }}>
            Findly is a community-driven platform that helps people reconnect
            with their lost belongings and return found items with ease. Whether
            you’ve misplaced something valuable or discovered an item that needs
            to find its owner, Findly makes the process simple, secure, and
            trustworthy. Together, we’re building a space where honesty meets
            technology to bring lost things back home.
          </p>
        </div>
        <div className="col-md-6 text-light d-flex justify-content-center gap-4">
          <div className="w-100">
            <h5 className="mb-3 fw-bold">Explore</h5>
            <div className="d-flex flex-column ">
              <Link className="text-decoration-none mb-2" to={'/'}>Home</Link>
              <Link className="text-decoration-none mb-2" to={'/'}>About</Link>
              <Link className="text-decoration-none mb-2" to={'/'}>Contact</Link>
              <Link className="text-decoration-none" to={'/login'}>Login</Link>
            </div>
          </div>
          <div className="w-100">
             <h5 className="mb-3 fw-bold">Follow along</h5>
             <div className="d-flex flex-wrap gap-3">
                <i className="fa-brands fa-facebook fs-3"></i>
                <i className="fa-brands fa-github fs-3"></i>
                <i className="fa-brands fa-linkedin fs-3"></i>
                <i className="fa-brands fa-instagram fs-3"></i>
             </div>
          </div>
        </div>
        <p className="col-12 text-center mb-0 pt-3" style={{ color: "rgba(255,255,255,.55)", borderTop: "1px solid rgba(255,255,255,.1)" }}>&copy; {new Date().getFullYear()} Findly. Built for helpful communities.</p>
      </div>
    </footer>
  );
};

export default Footer;
