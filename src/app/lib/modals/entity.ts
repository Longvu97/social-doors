import mongoose from "mongoose";

const COLLECTION: string = process.env.COLLECTION as string;

const entitySchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
  },
}, {
  strict: false,
  timestamps: true,
  collection: COLLECTION,
});

entitySchema.index({ type: 1 });

const Entity = mongoose.models[COLLECTION] || mongoose.model(COLLECTION, entitySchema);

export default Entity;
