import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    accessToken: { type: String, required: true },
    refreshToken: { type: String, required: true },
    lastLoggedIn: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
    loggedOutAt: { type: Date, default: null }
  },
  { timestamps: true }
);

export default mongoose.model("Session", sessionSchema);

