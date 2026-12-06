
import { useEffect, useState } from "react";
import {
  Users,
  ReceiptText,
  Tags,
  ShieldCheck
} from "lucide-react";

import API_BASE_URL from "../api";

const API_URL = `${API_BASE_URL}/api`;

function getCookie(name) {
  const cookies = document.cookie.split(";");

  for (let cookie of cookies) {
    const [key, ...value] = cookie.trim().split("=");
    if (key === name) {
      return decodeURIComponent(value.join("="));
    }
  }

  return null;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingUser, setUpdatingUser] = useState(null);

  const loadDashboard = async () => {
    try {
      const [statsResponse, usersResponse, profileResponse] =
        await Promise.all([
          fetch(`${API_URL}/admin/dashboard/`, {
            credentials: "include"
          }),
          fetch(`${API_URL}/admin/users/`, {
            credentials: "include"
          }),
          fetch(`${API_URL}/profile/`, {
            credentials: "include"
          })
        ]);

      const statsData = await statsResponse.json();
      const usersData = await usersResponse.json();
      const profileData = await profileResponse.json();

      if (!statsResponse.ok) {
        throw new Error(statsData.error || "Unable to load dashboard");
      }

      if (!usersResponse.ok) {
        throw new Error(usersData.error || "Unable to load users");
      }

      if (!profileResponse.ok) {
        throw new Error(profileData.error || "Unable to load profile");
      }

      setStats(statsData);
      setUsers(usersData.users || []);
      setCurrentUserId(profileData.id);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const toggleUserStatus = async (user) => {
    const newStatus = !user.is_active;

    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus ? "activate" : "deactivate"} ${user.username}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingUser(user.id);

      const csrfToken = getCookie("csrftoken");

      if (!csrfToken) {
        throw new Error("CSRF token missing. Please refresh the page.");
      }

      const response = await fetch(`${API_URL}/admin/toggle-user/`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfToken
        },
        body: JSON.stringify({
          user_id: user.id,
          is_active: newStatus
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update user status");
      }

      setUsers(previousUsers =>
        previousUsers.map(item =>
          item.id === user.id
            ? { ...item, is_active: data.is_active }
            : item
        )
      );

      alert(data.message);

    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingUser(null);
    }
  };

  const cards = stats
    ? [
        { title: "Total Users", value: stats.total_users, icon: Users },
        { title: "Total Transactions", value: stats.total_transactions, icon: ReceiptText },
        { title: "Total Categories", value: stats.total_categories, icon: Tags }
      ]
    : [];

  if (loading) return <p>Loading Admin Dashboard...</p>;

  if (error) {
    return (
      <div>
        <h2>Admin Access</h2>
        <p style={{ color: "red" }}>{error}</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: "30px" }}>
        <ShieldCheck size={35} color="#2563eb" />
        <h1>Admin Dashboard</h1>
        <p>Welcome to PennyWise Administration</p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "20px"
      }}>
        {cards.map(({ title, value, icon: Icon }) => (
          <div key={title} style={{
            background: "white",
            padding: "25px",
            borderRadius: "12px",
            boxShadow: "0 3px 12px rgba(0,0,0,0.06)"
          }}>
            <Icon size={28} color="#2563eb" />
            <h3>{title}</h3>
            <h2>{value}</h2>
          </div>
        ))}
      </div>

      <div style={{ marginTop: "35px" }}>
        <h2>Registered Users</h2>
        <p>View and manage all registered PennyWise accounts.</p>

        <div style={{
          background: "white",
          borderRadius: "12px",
          padding: "15px",
          overflowX: "auto",
          boxShadow: "0 3px 12px rgba(0,0,0,0.06)"
        }}>
          <table style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left"
          }}>
            <thead>
              <tr>
                {[
                  "ID",
                  "Username",
                  "Email",
                  "Registration Date",
                  "Status",
                  "Action"
                ].map(item => (
                  <th key={item} style={{
                    padding: "14px",
                    borderBottom: "1px solid #e5e7eb"
                  }}>
                    {item}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{
                    padding: "20px",
                    textAlign: "center"
                  }}>
                    No registered users found.
                  </td>
                </tr>
              ) : (
                users.map(user => (
                  <tr key={user.id}>
                    <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                      {user.id}
                    </td>

                    <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                      {user.username}
                    </td>

                    <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                      {user.email}
                    </td>

                    <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                      {user.date_joined}
                    </td>

                    <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                      <span style={{
                        color: user.is_active ? "green" : "red",
                        fontWeight: "600"
                      }}>
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                      <button
                        disabled={
                          user.id === currentUserId ||
                          updatingUser === user.id
                        }
                        onClick={() => toggleUserStatus(user)}
                        style={{
                          padding: "8px 14px",
                          border: "none",
                          borderRadius: "6px",
                          background: user.is_active ? "#fee2e2" : "#dcfce7",
                          color: user.is_active ? "#b91c1c" : "#15803d",
                          cursor: "pointer",
                          fontWeight: "600",
                          opacity:
                            user.id === currentUserId ||
                            updatingUser === user.id ? 0.5 : 1
                        }}
                      >
                        {updatingUser === user.id
                          ? "Updating..."
                          : user.id === currentUserId
                            ? "Your Account"
                            : user.is_active
                              ? "Deactivate"
                              : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
