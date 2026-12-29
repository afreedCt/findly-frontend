import React, { useContext } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import logoPic from "../assets/logo.jpg";
import { userContext } from "../context/userContext";
import SERVER_URL from "../server/server";
import Badge from "react-bootstrap/Badge";
import userPlaceholder from "../assets/user-profile-1.jpg";

const UserHeader = ({ searchBar }) => {
  const navigate = useNavigate();
  const { setUser } = useContext(userContext);
  const handleLogout = () => {
    sessionStorage.clear();
    setUser("");

    setTimeout(() => {
      navigate("/");
    }, 100);
    // console.log("going....")
  };

  const { user, messageCount, searchData, setSearchData } =
    useContext(userContext);
  // console.log(user)
  if (!user)
    return (
      <nav className="navbar member-nav">
        <div className="container-fluid">
          <Link className="navbar-brand fs-3 fw-bold" to="/">
            Findly
          </Link>
          <Link className="nav-link" to="/all-posts">
            Browse reports
          </Link>
          {searchBar && (
            <input
              aria-label="Search reports"
              className="form-control w-auto ms-auto"
              type="search"
              value={searchData}
              onChange={(event) => setSearchData(event.target.value)}
              placeholder="Search items or location"
            />
          )}
          <Link className="btn btn-outline-primary ms-2" to="/login">
            Sign in
          </Link>
        </div>
      </nav>
    );
  return (
    <div>
      <nav
        className="navbar navbar-expand-lg member-nav w-100"
        data-bs-theme="light"
      >
        <div className="container-fluid">
          <a className="navbar-brand fs-3 fw-bold" href="/">
            <img src={logoPic} className="brand-mark me-2" alt="Findly" />
            Findly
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
          <div className="collapse navbar-collapse" id="navbarColor01">
            <ul className="navbar-nav me-auto user-header d-flex">
              <li className="nav-item">
                <NavLink
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                  to="/all-posts"
                >
                  All Posts
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                  to="/claims"
                >
                  Claims
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                  to="/conversations"
                >
                  Conversations
                </NavLink>
              </li>
              <li className="nav-item d-flex">
                <NavLink
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                  to="/messages"
                >
                  Messages
                </NavLink>
                {messageCount !== 0 && (
                  <div>
                    <Badge bg="secondary">{messageCount}</Badge>
                  </div>
                )}
              </li>
              <li className="nav-item">
                <NavLink
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                  to="/donation"
                >
                  Donation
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
                        className="rounded-circle me-2"
                        width={35}
                        height={35}
                        src={
                          user.profilePic.startsWith("http")
                            ? user.profilePic
                            : `${SERVER_URL}/uploads/${user.profilePic}`
                        }
                        alt="User profile"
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
                    {/* <img className="rounded-circle" src={user?.image} alt="user profile" /> */}
                    My Profile
                  </Link>
                  <Link className="dropdown-item" to={"/my-posts"}>
                    My Posts
                  </Link>
                  <div className="dropdown-divider"></div>
                  <Link onClick={handleLogout} className="dropdown-item">
                    Logout
                  </Link>
                </div>
              </li>
              {/* <li className="nav-item ms-3">
                <Link className="nav-link fs-5" to={"/match-posts"}>
                  Matched Posts
                </Link>
              </li> */}
            </ul>

            {searchBar && (
              <input
                className="form-control"
                // style={{marginLeft:"auto"}}
                value={searchData}
                onChange={(e) => setSearchData(e.target.value)}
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

export default UserHeader;
