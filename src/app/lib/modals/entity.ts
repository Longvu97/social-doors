import mongoose from "mongoose";

import { ENV } from "@/const/settings";

const entitySchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
  },
}, {
  strict: false,
  timestamps: true,
  collection: ENV,
});

entitySchema.index({ type: 1 });

const Entity = mongoose.models[ENV] || mongoose.model(ENV, entitySchema);

export default Entity;
