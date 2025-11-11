import mongoose from "mongoose";

const userSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: "Session", required: true }
  },
  { timestamps: true }
);

export default mongoose.model("UserSession", userSessionSchema);

