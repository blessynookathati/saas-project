const express = require("express");
const Project = require("../models/Project");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", auth, async (req, res) => {
  const project = await Project.create({
    name: req.body.name,
    tenantId: req.user.tenantId
  });
  res.json(project);
});

router.get("/", auth, async (req, res) => {
  const projects = await Project.find({ tenantId: req.user.tenantId });
  res.json(projects);
});

module.exports = router;
