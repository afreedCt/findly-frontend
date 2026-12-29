import React, { useContext } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import SERVER_URL from "../server/server";
import { userContext } from "../context/userContext";
import userPlaceholder from "../assets/user-profile-1.jpg";

const AdminHeader = ({ searchBar }) => {
  const navigate = useNavigate();
  const { user, setUser } = useContext(userContext);
  const handleLogout = () => {
    sessionStorage.clear();
    setUser("");
    setTimeout(() => {
      navigate("/");
    }, 100);
  };
  return (
    <div className="">
      <nav className="navbar navbar-expand-lg member-nav" data-bs-theme="light">
        <div className="container-fluid p-0">
          <Link to={"/admin-dashboard"} className="navbar-brand fs-3 fw-bold">
            Findly - Admin
          </Link>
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
          <div className="collapse navbar-collapse" id="navbarColor01">
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <NavLink
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                  to="/admin/all-posts"
                >
                  All Posts
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                  to="/admin/all-claims"
                >
                  All Claims
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                  to="/admin/all-users"
                >
                  All Users
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                  to="/admin/all-reports"
                >
                  All Reports
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                  to="/admin/dashboard"
                >
                  Dashboard
                </NavLink>
              </li>
              <li className="nav-item dropdown d-flex align-items-center">
                <a
                  className="nav-link dropdown-toggle account-dropdown-toggle"
                  data-bs-toggle="dropdown"
                  href="#"
                  role="button"
                  aria-haspopup="true"
                  aria-expanded="false"
                >
                  Account
                </a>
                <div className="dropdown-menu">
                  <Link to={"/account"} className="dropdown-item">
                    {user?.profilePic ? (
                      <img
                        className="rounded-circle me-1"
                        width={35}
                        height={35}
                        src={
                          user.profilePic.startsWith("http")
                            ? user.profilePic
                            : `${SERVER_URL}/uploads/${user.profilePic}`
                        }
                        alt="user profile"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = userPlaceholder;
                        }}
                      />
                    ) : (
                      <img
                        className="rounded-circle me-2"
                        width={35}
                        height={35}
                        src={userPlaceholder}
                        alt="Default user profile"
                      />
                    )}
                    My Profile
                  </Link>
                  {/* <Link class="dropdown-item" to={"/my-posts"}>
                    My Posts
                  </Link> */}
                  <div className="dropdown-divider"></div>
                  <Link onClick={handleLogout} className="dropdown-item">
                    Logout
                  </Link>
                </div>
              </li>
            </ul>

            {/* <div className="nav-item btn btn-light text-primary">
              <Link
                onClick={handleLogout}
                className="nav-link fs-5 text- me-2"
                to={"/logout"}
              >
                Logout
              </Link>
            </div> */}

            {searchBar && (
              <input
                className="p-2 bg-white text-dark "
                // style={{marginLeft:"auto"}}
                // onChange={(e) => setEmail(e.target.value)}
                type="search"
                placeholder="search by place"
              />
            )}
          </div>
        </div>
      </nav>
    </div>
  );
};

export default AdminHeader;
