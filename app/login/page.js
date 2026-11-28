"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loadData } from "../../lib/store";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [restaurantName, setRestaurantName] = useState("Restaurant POS");

  useEffect(() => {
    if (sessionStorage.getItem("pos_authed") === "1") {
      router.replace("/dashboard");
      return;
    }
    if (sessionStorage.getItem("pos_idle_signout") === "1") {
      sessionStorage.removeItem("pos_idle_signout");
      setInfo(
        "You were signed out automatically after 6 hours without activity. Please log in again."
      );
    }
    const data = loadData();
    if (data && data.settings && data.settings.restaurantName) {
      setRestaurantName(data.settings.restaurantName);
    }
  }, [router]);

  function handleSubmit(e) {
    e.preventDefault();
    const data = loadData();
    const s = data.settings;
    if (username.trim() === s.username && password === s.password) {
      sessionStorage.setItem("pos_authed", "1");
      sessionStorage.setItem("pos_last_activity", String(Date.now()));
      router.replace("/dashboard");
    } else {
      setError("Wrong username or password. Please try again.");
    }
  }

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={handleSubmit}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="login-logo" src="/logo.png" alt="Zatoor Fast Food logo" />
        <h1>{restaurantName}</h1>
        <p className="login-sub">Point of Sale — Staff Login</p>
        <label className="field">
          <span>Username</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoFocus
            required
          />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        {info ? <div className="info-box">{info}</div> : null}
        {error ? <div className="error-box">{error}</div> : null}
        <button type="submit" className="btn btn-primary btn-block btn-lg">
          Login
        </button>
      </form>
    </div>
  );
}
