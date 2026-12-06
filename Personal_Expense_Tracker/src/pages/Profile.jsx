
import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Hash,
  LogOut,
  ShieldCheck,
  Wallet,
  CalendarDays,
  Sparkles
} from "lucide-react";

import API_BASE_URL from "../api";

const API_URL = `${API_BASE_URL}/api`;

export default function Profile({ onLogout }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/profile/`, {
      method: "GET",
      credentials: "include",
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load profile");
        }

        setProfile(data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="profile-loading">Loading your profile...</div>;

  if (error) {
    return <div className="profile-error">{error}. Please login again.</div>;
  }

  const initial = (profile.full_name || profile.username || "U")
    .charAt(0).toUpperCase();

  return (
    <div className="modern-profile">

      <div className="profile-heading">
        <div>
          <span className="profile-eyebrow">
            <Sparkles size={15} /> YOUR PERSONAL SPACE
          </span>
          <h1>My Profile</h1>
          <p>Manage your personal information and account.</p>
        </div>
      </div>

      <div className="profile-main-card">

        <div className="profile-cover">
          <div className="profile-cover-icon">
            <Wallet size={28} />
          </div>
          <span>Welcome to PennyWise</span>
        </div>

        <div className="profile-user-section">
          <div className="profile-large-avatar">
            {initial}
          </div>

          <div className="profile-user-info">
            <h2>{profile.full_name || profile.username}</h2>
            <p>{profile.email || "Email not provided"}</p>
            <span className="profile-active-badge">
              <span></span> Active Account
            </span>
          </div>
        </div>

        <div className="profile-divider"></div>

        <div className="profile-details-heading">
          <h3>Personal Information</h3>
          <p>Your registered account details</p>
        </div>

        <div className="profile-info-grid">

          <div className="profile-info-card">
            <div className="profile-info-icon blue">
              <User size={21} />
            </div>
            <div>
              <small>Username</small>
              <strong>{profile.username}</strong>
            </div>
          </div>

          <div className="profile-info-card">
            <div className="profile-info-icon purple">
              <Mail size={21} />
            </div>
            <div>
              <small>Email Address</small>
              <strong>{profile.email || "Not provided"}</strong>
            </div>
          </div>

          <div className="profile-info-card">
            <div className="profile-info-icon green">
              <Hash size={21} />
            </div>
            <div>
              <small>User ID</small>
              <strong>#{profile.id}</strong>
            </div>
          </div>

          <div className="profile-info-card">
            <div className="profile-info-icon orange">
              <ShieldCheck size={21} />
            </div>
            <div>
              <small>Account Type</small>
              <strong>{profile.is_admin ? "Administrator" : "Standard User"}</strong>
            </div>
          </div>

        </div>

        <div className="profile-divider"></div>

        <div className="profile-bottom">
          <div className="profile-security-note">
            <ShieldCheck size={20} />
            <div>
              <strong>Your account is protected</strong>
              <small>Your personal finance workspace is ready.</small>
            </div>
          </div>

          <button className="profile-logout-btn" onClick={onLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>

      </div>
    </div>
  );
}
