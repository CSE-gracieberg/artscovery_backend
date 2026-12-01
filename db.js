require("dotenv").config();
const mongoose = require("mongoose");

const Resource = mongoose.model(
  "Resource",
  new mongoose.Schema({
    img_name: String,
    name: String,
    category: String,
    description: String,
    skill_level: String,
    link: String,
  })
);

const starters = [
  { img_name: "images/samdoesarts.png", name: "SamDoesArts", category: "video", description: "Great for learning character design and portraits!", skill_level: "All levels", link: "https://www.youtube.com/@samdoesarts" },
  { img_name: "images/artkids.png", name: "ArtForKidsHub", category: "video", description: "Simple drawings for beginners, geared towards children.", skill_level: "Beginner", link: "https://www.youtube.com/@artforkidshub" },
  { img_name: "images/artsherpa.png", name: "The Art Sherpa", category: "video", description: "Step-by-step real-time painting tutorials", skill_level: "Beginner", link: "https://www.youtube.com/@TheArtSherpa" },
  { img_name: "images/superraedizzle.png", name: "SuperRaeDizzle", category: "video", description: "Learn about different ways to create realism art!", skill_level: "Intermediate", link: "https://www.youtube.com/@SuperRaedizzle" },
  { img_name: "images/smarthistory.png", name: "Smarthistory", category: "video", description: "Learn about the history of art in an AP art history layout!", skill_level: "All levels", link: "https://www.youtube.com/@smarthistory-art-history" },
  { img_name: "images/strathmore.png", name: "Strathmore", category: "shopping", description: "Sketchbooks", skill_level: "All levels", link: "https://www.strathmoreartist.com/" },
  { img_name: "images/prismacolor.png", name: "PrismaColor", category: "shopping", description: "Colored pencils, markers, graphite, and more", skill_level: "All levels", link: "https://www.prismacolor.com/" },
  { img_name: "images/amazon.png", name: "Amazon", category: "shopping", description: "Beginner level art supplies", skill_level: "Beginner", link: "https://www.amazon.com/stores/AmazonBasics/page/FE852838-DC10-408A-BEC6-3659486F2F6C" },
  { img_name: "images/michaels.png", name: "Michaels", category: "shopping", description: "My go-to for any level of paint and painting supplies", skill_level: "All levels", link: "https://www.michaels.com/shop/art-supplies/paint-painting-supplies/fine-art-paint" },
  { img_name: "images/crayola.png", name: "Crayola", category: "shopping", description: "Good, cheap supplies. Great for kids!", skill_level: "Beginner", link: "https://www.crayola.com/products" },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);

  // only add the starters if the collection is empty
  const count = await Resource.countDocuments();
  if (count === 0) {
    await Resource.insertMany(starters);
    console.log("Added starter resources");
  } else {
    console.log("Resources already exist, skipping");
  }

  await mongoose.disconnect();
}

seed();