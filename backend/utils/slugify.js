const slugify = require("slugify");
const crypto = require("crypto");

const createBaseSlug = (title) => {
    return slugify(title, {
      lower: true, 
      strict: true,
      trim: true
    });
}
const createUniqueSlug = (title) => {
  if (!title) return "";
  const base = createBaseSlug(title);
  if (!base) return "";
  const suffix = crypto.randomBytes(2).toString("hex");
  return `${base}-${suffix}`;
}

module.exports = { createBaseSlug, createUniqueSlug };
