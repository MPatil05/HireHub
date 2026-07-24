import express from "express";
import userRoutes from "./routes/userRoutes.js";

const app = express();

app.use(express.json());

app.use("/users", userRoutes);

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.json({ message: "Backend API is running" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

