// src/components/Dashboard.jsx
import React from "react";

function Dashboard() {
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>🎓 Welcome to IMSS Campus</h1>
        <p style={styles.subtitle}>
          Your security & license management system
        </p>
      </div>
    </div>
  );
}

export default Dashboard;

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    backgroundColor: "#f8f9fa", // light gray background
  },
  card: {
    backgroundColor: "#fff",
    padding: "40px 60px",
    borderRadius: "15px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
    textAlign: "center",
  },
  title: {
    fontSize: "2rem",
    fontWeight: "700",
    color: "#800000", // maroon
    marginBottom: "10px",
  },
  subtitle: {
    fontSize: "1.1rem",
    color: "#555",
  },
};
