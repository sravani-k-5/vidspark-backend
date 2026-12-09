require("dotenv").config();
const mongoose = require("mongoose");
const Video = mongoose.model("sharing", new mongoose.Schema({}, { strict: false }));

(async () => {
  await mongoose.connect(process.env.MOGOOURI);

  // Uncategorized videos, newest first (path starts with a timestamp)
  const vids = await Video.find({ vidcategory: "Uncategorized" }).sort({ path: -1 }).lean();

  const half = Math.ceil(vids.length / 2);
  const trending = vids.slice(0, half).map((v) => v._id);
  const podcasts = vids.slice(half).map((v) => v._id);

  await Video.updateMany({ _id: { $in: trending } }, { $set: { vidcategory: "Trending" } });
  await Video.updateMany({ _id: { $in: podcasts } }, { $set: { vidcategory: "Podcasts" } });

  console.log("Trending:", trending.length, "| Podcasts:", podcasts.length);
  process.exit();
})();