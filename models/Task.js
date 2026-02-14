const mongoose = require("mongoose");

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  projectId: { type: String, required: true },
  tenantId: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model("Task", TaskSchema);
