const router = require("express").Router();
const auth = require("../middleware/auth");
const Project = require("../models/Project");
const Version = require("../models/Version");
const Message = require("../models/Message");
const { generate } = require("../services/ai");

router.use(auth);

router.get("/", async (req, res) => {
  res.json(await Project.find({ owner: req.userId }).sort("-createdAt"));
});

router.post("/", async (req, res) => {
  try {
    const { title, description } = req.body;
    const project = await Project.create({ owner: req.userId, title, description });
    await Message.create({ project: project._id, role: "user", content: description });
    const out = await generate(description);
    const version = await Version.create({ project: project._id, number: 1, srs: out.srs, diagrams: out.diagrams, entities: out.entities });
    await Message.create({ project: project._id, role: "bot", content: out.summary });
    res.json({ project, version, summary: out.summary });
  } catch (e) { res.status(500).json({ msg: e.message }); }
});

router.get("/:id", async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, owner: req.userId });
  if (!project) return res.status(404).json({ msg: "Not found" });
  const versions = await Version.find({ project: project._id }).sort("number");
  const messages = await Message.find({ project: project._id }).sort("createdAt");
  res.json({ project, versions, messages });
});

router.post("/:id/chat", async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, owner: req.userId });
    if (!project) return res.status(404).json({ msg: "Not found" });
    const last = await Version.findOne({ project: project._id }).sort("-number");
    await Message.create({ project: project._id, role: "user", content: req.body.message });
    const out = await generate(project.description, { srs: last.srs, diagrams: last.diagrams, entities: last.entities }, req.body.message);
    const version = await Version.create({ project: project._id, number: last.number + 1, srs: out.srs, diagrams: out.diagrams, entities: out.entities });
    await Message.create({ project: project._id, role: "bot", content: out.summary });
    res.json({ version, summary: out.summary });
  } catch (e) { res.status(500).json({ msg: e.message }); }
});

const { build, zip, clean } = require("../services/generator");
router.get("/:id/download", async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, owner: req.userId });
    if (!project) return res.status(404).json({ msg: "Not found" });
    const versions = await Version.find({ project: project._id }).sort("number");
    const v = versions[+req.query.v] || versions[versions.length - 1];
    res.attachment(clean(project.title) + ".zip");
    zip(build(project, v), res);
  } catch (e) { res.status(500).json({ msg: e.message }); }
});

module.exports = router;
