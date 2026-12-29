import React, { useState } from "react";
import FloatingLabel from "react-bootstrap/FloatingLabel";
import Form from "react-bootstrap/Form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Header from "../components/Header";
import LogoPic from "../assets/logo.jpg";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { loginAPI, registerAPI } from "../server/allAPI";
import { useContext } from "react";
import { userContext } from "../context/userContext";
// import OtpInput from "../components/otpInput";
import SERVER_URL from "../server/server";

const AuthPage = ({ isLogin }) => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // const [key,setKey]=useState("")
  const navigate = useNavigate();
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  const { setUser } = useContext(userContext);

  const handleRegister = async () => {
    if (username && email && password) {
      try {
        const res = await registerAPI({ username, email, password });
        console.log("register res : ", res);
        if (res.status === 406) {
          toast.warning(res.response.data.message);
        }
        if (res.status === 201) {
          console.log("first");
          // setTimeout(() => {
          setUsername("");
          setEmail("");
          setPassword("");
          // }, 100);
          console.log(username, email, password);
          toast.success("successfully created");
          navigate("/login");
        }
      } catch (error) {
        toast.error(error.message);
      }
    }
  };

  const handleLogin = async () => {
    if (email && password) {
      try {
        const res = await loginAPI({ email, password });
        console.log("res", res);
        if (res.status == 406) {
          toast.info(res.response.data.message);
        }

        if (res.status == 401) {
          toast.warning("Incorrect password");
        }

        if (res.status === 201) {
          sessionStorage.setItem("user", JSON.stringify(res.data.user));
          sessionStorage.setItem("token", res.data.token);
          toast.success(res.data.message);
          setUser(res.data.user);
          if (!res.data.user.isActive) {
            toast.error("you are baned by admin");
            return;
          }

          if (res.data.user.role == "user") {
            // console.log("to user dashboard");
            navigate("/user-dashboard");
          } else {
            // console.log("to admin dashboard");
            navigate("/admin-dashboard");
          }
        }
      } catch (error) {
        // console.log("error to login in authPage : ", error.message);
        toast.error(error.message);
      }
    } else {
      toast.warning("Enter all fields");
    }
  };

  const handleGoogleSuccess = async (res) => {
    try {
      const token = res.credential;
      const response = await axios.post(`${SERVER_URL}/api/auth/google`, {
        token,
      });

      if (!response.data.user.isActive) {
        toast.error("you are baned by admin");
        return;
      }

      setUser(response.data.user);
      // console.log("first", response.data.user);
      sessionStorage.setItem("user", JSON.stringify(response.data.user));
      sessionStorage.setItem("token", response.data.appToken);
      if (response.data.user.role == "user") {
        // console.log("to user dashboard");
        navigate("/user-dashboard");
      } else {
        // console.log("to admin dashboard");
        navigate("/admin-dashboard");
      }
      toast.success("successfully logined");
    } catch (error) {
      console.log(error.message);
      toast.error(error.message);
    }
  };

  return (
    <div className="commonBg">
      <div>
        <Header />
      </div>
      <div className="auth-layout d-flex justify-content-center align-items-center py-5">
        <div className="auth-card row mx-3 mx-md-auto bg-white">
          <div className="col-md-6 right p-4">
            {/* {!otp ? ( */}
            <div
              key={isLogin ? "login" : "register"}
              className="auth-form-panel"
            >
              <div className="auth-title-wrap text-center">
                <span className="auth-icon">
                  <i className="fa-solid fa-sparkles"></i>
                </span>
                <h1 className="fw-bold text-dark mb-2">
                  {isLogin ? "Login" : "Register"}
                </h1>
                <p className="auth-subtitle">
                  {isLogin
                    ? "Welcome back — your community is waiting."
                    : "Create an account and start helping your community."}
                </p>
              </div>
              <form
                className="auth-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  isLogin ? handleLogin() : handleRegister();
                }}
              >
                {!isLogin && (
                  <FloatingLabel
                    controlId="floatingInput2"
                    label="username"
                    className="mb-3"
                  >
                    <Form.Control
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      type="text"
                      placeholder="enter your username"
                    />
                  </FloatingLabel>
                )}

                <FloatingLabel
                  controlId="floatingInput1"
                  label="Email"
                  className="mb-3"
                >
                  <Form.Control
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                  />
                </FloatingLabel>

                <FloatingLabel controlId="floatingPassword" label="Password">
                  <Form.Control
                    value={password}
                    // onKeyDown={(e) => handleKeyDown(e)}
                    onChange={(e) => setPassword(e.target.value)}
                    type="password"
                    placeholder="Password"
                  />
                </FloatingLabel>
              </form>
              {
                isLogin ? (
                  <button
                    type="button"
                    onClick={handleLogin}
                    className="btn btn-primary w-100 my-3"
                  >
                    Login <i className="fa-solid fa-arrow-right ms-1"></i>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleRegister}
                    className="btn btn-primary w-100 my-3"
                  >
                    Create account{" "}
                    <i className="fa-solid fa-arrow-right ms-1"></i>
                  </button>
                )
                // }
              }
              <div className="d-flex justify-content-center d-sm-block justify-content-sm-center">
                {googleClientId ? (
                  <GoogleOAuthProvider clientId={googleClientId}>
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={() =>
                        toast.error(
                          "Google sign-in was cancelled or could not be completed",
                        )
                      }
                    />
                  </GoogleOAuthProvider>
                ) : (
                  <p className="auth-oauth-notice mb-0">
                    Google sign-in is not configured for this environment.
                  </p>
                )}
              </div>
              {isLogin ? (
                <p className="auth-switch d-flex d-md-none mt-3 mb-0">
                  Don't have an account?{" "}
                  <Link to={"/register"}>Create one</Link>
                </p>
              ) : (
                <p className="auth-switch d-flex d-md-none mt-3 mb-0">
                  Already have an account? <Link to={"/login"}>Log in</Link>
                </p>
              )}
            </div>
            {/* )  */}
            {/* : (
              // for otp section
              <OtpInput
                email={email}
                length={6}
                onSubmitOtp={handleVerifyOtp}
              />
            )} */}
          </div>

          <div
            className="left auth-welcome-panel col-md-6 d-none d-md-flex flex-column justify-content-center align-items-center text-white"
            style={{
              background: "linear-gradient(135deg, #aa38e3, #6357e8)",
            }}
          >
            <img
              src={LogoPic}
              width={100}
              height={100}
              className="rounded-circle mt-5"
              alt="logo"
            />
            <h1>{isLogin ? "Hello Friend !" : "Welcome back !"}</h1>
            <h5 className=" p-3">
              {isLogin ? "Don't have an Account" : "Already have an Account"}
            </h5>
            {isLogin ? (
              <Link
                className="text-decoration-none text-white fw-bold btn btn-white border border-2"
                to={"/register"}
              >
                Register
              </Link>
            ) : (
              <Link
                className="text-decoration-none text-white fw-bold btn btn-white border border-2"
                to={"/login"}
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
