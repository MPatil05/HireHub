import express from "express";
import userRoutes from "./routes/userRoutes.js";
import authRoutes from './routes/authRoutes.js';
import cookieParser from 'cookie-parser';



const app = express();
app.use(cookieParser());
app.use(express.json());

app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.json({ message: "Backend API is running" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

