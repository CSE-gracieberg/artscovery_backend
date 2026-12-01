require("dotenv").config();
const express = require("express");
const cors = require("cors");
const Joi = require("joi");
const multer = require("multer");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const app = express();

app.use(cors());
app.use(express.json());
app.use("/images", express.static(path.join(__dirname, "images")));

// saves uploaded logos into the images folder with a unique name
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "images")),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "-")),
});
const upload = multer({ storage });

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("connected to mongodb"))
  .catch((error) => console.log("couldn't connect to mongodb", error));

const resourceSchema = new mongoose.Schema({
  img_name: String,
  name: String,
  category: String,
  description: String,
  skill_level: String,
  link: String,
});

const Resource = mongoose.model("Resource", resourceSchema);

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

app.get("/api/resources", async (req, res) => {
  const resources = await Resource.find();
  res.send(resources);
});

const validateResource = (resource) => {
  const schema = Joi.object({
    _id: Joi.allow(""),
    name: Joi.string().trim().min(3).max(60).required(),
    category: Joi.string().valid("video", "shopping").required(),
    description: Joi.string().trim().min(10).max(200).required(),
    skill_level: Joi.string()
      .valid("Beginner", "Intermediate", "Advanced", "All levels")
      .required(),
    link: Joi.string().trim().uri({ scheme: ["http", "https"] }).required(),
  });

  return schema.validate(resource);
};

const removeUploadedImage = (imgName) => {
  if (!imgName) return;
  const file = path.basename(imgName);
  if (/^\d{10,}-/.test(file)) {
    fs.unlink(path.join(__dirname, "images", file), () => {});
  }
};

app.post("/api/resources", upload.single("img"), async (req, res) => {
  const result = validateResource(req.body);

  if (result.error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    res.status(400).send(result.error.details[0].message);
    return;
  }

  const resource = new Resource({
    img_name: req.file ? `images/${req.file.filename}` : "images/default.png",
    name: result.value.name,
    category: result.value.category,
    description: result.value.description,
    skill_level: result.value.skill_level,
    link: result.value.link,
  });

  const newResource = await resource.save();
  res.status(200).send(newResource);
});

app.put("/api/resources/:id", upload.single("img"), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    if (req.file) fs.unlink(req.file.path, () => {});
    res.status(404).send("Resource not found");
    return;
  }

  const result = validateResource(req.body);

  if (result.error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    res.status(400).send(result.error.details[0].message);
    return;
  }

  const resource = await Resource.findById(req.params.id);

  if (!resource) {
    if (req.file) fs.unlink(req.file.path, () => {});
    res.status(404).send("Resource not found");
    return;
  }

  // a new logo replaces the old one,no upload keeps the current logo
  if (req.file) {
    removeUploadedImage(resource.img_name);
    resource.img_name = `images/${req.file.filename}`;
  }

  resource.name = result.value.name;
  resource.category = result.value.category;
  resource.description = result.value.description;
  resource.skill_level = result.value.skill_level;
  resource.link = result.value.link;

  const updatedResource = await resource.save();
  res.status(200).send(updatedResource);
});

app.delete("/api/resources/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).send("Resource not found");
    return;
  }

  const resource = await Resource.findByIdAndDelete(req.params.id);

  if (!resource) {
    res.status(404).send("Resource not found");
    return;
  }

  removeUploadedImage(resource.img_name);
  res.status(200).send(resource);
});

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log("Server running on port " + port);
});