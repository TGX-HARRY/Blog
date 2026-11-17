const User = require("../models/user.model");

const updateProfile = async (userId, updatedData) => {
    const allowedUpdates = {};

    if (updatedData.username !== undefined) {
      allowedUpdates.username = updatedData.username.trim().toLowerCase();
    }
    if (updatedData.gender !== undefined) {
      allowedUpdates.gender = updatedData.gender;
    }
    if (updatedData.contact !== undefined) {
      allowedUpdates.contact = updatedData.contact;
    }
    if (updatedData.avatarUrl !== undefined) {
      allowedUpdates.avatarUrl = updatedData.avatarUrl;
    }
    // Dot-notation updates individual social links without wiping existing ones
    if (updatedData.socials && typeof updatedData.socials === "object") {
      for (const [platform, url] of Object.entries(updatedData.socials)) {
        if (url !== undefined) {
          allowedUpdates[`socials.${platform}`] = url;
        }
      }
    }

    const newData = await User.findByIdAndUpdate(
      userId,
      { $set: allowedUpdates },
      {
        returnDocument: "after",
        lean: true,
        runValidators: true,
      },
    ).select("-password_hash -__v");

    return newData;
};

module.exports = { updateProfile };
