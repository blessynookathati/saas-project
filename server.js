require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const mongoose = require("mongoose");

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch(err => console.log("Mongo Error:", err));

const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);

app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK" });
});
app.get("/test-login", (req, res) => {
  res.send(`
    <h2>Login</h2>
    <input id="email" placeholder="Email" />
    <input id="password" type="password" placeholder="Password" />
    <button onclick="login()">Login</button>

    <script>
      async function login() {
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (data.token) {
          localStorage.setItem("token", data.token);
          alert("Login Success ✅");
          window.location.href = "/test-dashboard";
        } else {
          alert("Login Failed ❌");
        }
      }
    </script>
  `);
});
app.get("/test-dashboard", (req, res) => {
  res.send(`
    <h2>Admin Dashboard</h2>
    <button onclick="loadDashboard()">Load Dashboard</button>
    <pre id="result"></pre>

    <script>
      async function loadDashboard() {
        const token = localStorage.getItem("token");

        const res = await fetch("/api/admin-dashboard", {
          headers: {
            "Authorization": "Bearer " + token
          }
        });

        const data = await res.json();
        document.getElementById("result").innerText =
          JSON.stringify(data, null, 2);
      }
    </script>
  `);
});

const authMiddleware = require("./middleware/authMiddleware");

app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({
    message: "You accessed a protected route 🎉",
    userId: req.user.id,
  });
});

app.get("/test-login", (req, res) => {
  res.send(`
    <form method="POST" action="/api/auth/login">
      <input name="email" placeholder="Email" />
      <input name="password" placeholder="Password" />
      <button type="submit">Login</button>
    </form>
  `);
});
const adminMiddleware = require("./middleware/adminMiddleware");

app.get(
  "/api/admin-dashboard",
  authMiddleware,
  adminMiddleware,
  (req, res) => {
    res.json({
      message: "Welcome Admin 👑"
    });
  }
);

const jwt = require("jsonwebtoken");

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const tenant = await Tenant.findOne({ email });
    if (!tenant) {
      return res.status(400).json({ message: "Invalid Email" });
    }

    const isMatch = await tenant.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid Password" });
    }

    const token = jwt.sign(
  { id: user._id, role: user.role },
  "secretkey",
  { expiresIn: "1d" }
);


    res.json({
      message: "Login Successful ✅",
      token,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get("/test-protected", async (req, res) => {
  const token = req.query.token;

  try {
    const decoded = jwt.verify(token, "secretkey");
    res.json({
      message: "Access Granted ✅",
      userId: decoded.id,
    });
  } catch (err) {
    res.status(400).json({ message: "Invalid Token" });
  }
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
