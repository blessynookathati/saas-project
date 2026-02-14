const express = require("express");
const Task = require("../models/Task");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", auth, async (req, res) => {
  const task = await Task.create({
    title: req.body.title,
    projectId: req.body.projectId,
    tenantId: req.user.tenantId
  });
  res.json(task);
});

router.get("/", auth, async (req, res) => {
  const tasks = await Task.find({ tenantId: req.user.tenantId });
  res.json(tasks);
});

module.exports = router;
