const express = require("express");
const cors = require("cors");
const Joi = require("joi");
const multer = require("multer");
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

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

const resources = [
  { _id: 1, img_name: "images/samdoesarts.png", name: "SamDoesArts", category: "video", description: "Great for learning character design and portraits!", skill_level: "All levels", link: "https://www.youtube.com/@samdoesarts" },
  { _id: 2, img_name: "images/artkids.png", name: "ArtForKidsHub", category: "video", description: "Simple drawings for beginners, geared towards children.", skill_level: "Beginner", link: "https://www.youtube.com/@artforkidshub" },
  { _id: 3, img_name: "images/artsherpa.png", name: "The Art Sherpa", category: "video", description: "Step-by-step real-time painting tutorials", skill_level: "Beginner", link: "https://www.youtube.com/@TheArtSherpa" },
  { _id: 4, img_name: "images/superraedizzle.png", name: "SuperRaeDizzle", category: "video", description: "Learn about different ways to create realism art!", skill_level: "Intermediate", link: "https://www.youtube.com/@SuperRaedizzle" },
  { _id: 5, img_name: "images/smarthistory.png", name: "Smarthistory", category: "video", description: "Learn about the history of art in an AP art history layout!", skill_level: "All levels", link: "https://www.youtube.com/@smarthistory-art-history" },
  { _id: 6, img_name: "images/strathmore.png", name: "Strathmore", category: "shopping", description: "Sketchbooks", skill_level: "All levels", link: "https://www.strathmoreartist.com/" },
  { _id: 7, img_name: "images/prismacolor.png", name: "PrismaColor", category: "shopping", description: "Colored pencils, markers, graphite, and more", skill_level: "All levels", link: "https://www.prismacolor.com/" },
  { _id: 8, img_name: "images/amazon.png", name: "Amazon", category: "shopping", description: "Beginner level art supplies", skill_level: "Beginner", link: "https://www.amazon.com/stores/AmazonBasics/page/FE852838-DC10-408A-BEC6-3659486F2F6C" },
  { _id: 9, img_name: "images/michaels.png", name: "Michaels", category: "shopping", description: "My go-to for any level of paint and painting supplies", skill_level: "All levels", link: "https://www.michaels.com/shop/art-supplies/paint-painting-supplies/fine-art-paint" },
  { _id: 10, img_name: "images/crayola.png", name: "Crayola", category: "shopping", description: "Good, cheap supplies. Great for kids!", skill_level: "Beginner", link: "https://www.crayola.com/products" },
];

app.get("/api/resources", (req, res) => {
  res.json(resources);
});


const validateResource = (resource) => {
  const schema = Joi.object({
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

app.post("/api/resources", upload.single("img"), (req, res) => {
  const result = validateResource(req.body);

  if (result.error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    res.status(400).send(result.error.details[0].message);
    return;
  }

  const newResource = {
    _id: Math.max(...resources.map((r) => r._id)) + 1,
    img_name: req.file ? `images/${req.file.filename}` : "images/default.png",
    name: result.value.name,
    category: result.value.category,
    description: result.value.description,
    skill_level: result.value.skill_level,
    link: result.value.link,
  };

  resources.push(newResource);
  res.status(200).json(newResource);
});

const removeUploadedImage = (imgName) => {
  const file = path.basename(imgName);
  // uploaded files start with a timestamp
  if (/^\d{10,}-/.test(file)) {
    fs.unlink(path.join(__dirname, "images", file), () => {});
  }
};

app.put("/api/resources/:id", upload.single("img"), (req, res) => {
  const resource = resources.find((r) => r._id === parseInt(req.params.id));

  if (!resource) {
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

  // a new logo replaces the old one; no upload keeps the current logo
  if (req.file) {
    removeUploadedImage(resource.img_name);
    resource.img_name = `images/${req.file.filename}`;
  }

  resource.name = result.value.name;
  resource.category = result.value.category;
  resource.description = result.value.description;
  resource.skill_level = result.value.skill_level;
  resource.link = result.value.link;

  res.status(200).json(resource);
});

app.delete("/api/resources/:id", (req, res) => {
  const index = resources.findIndex((r) => r._id === parseInt(req.params.id));

  if (index === -1) {
    res.status(404).send("Resource not found");
    return;
  }

  const [removed] = resources.splice(index, 1);
  removeUploadedImage(removed.img_name);

  res.status(200).json(removed);
});

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log("Server running on port " + port);
});