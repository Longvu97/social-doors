import mongoose from "mongoose";

const COLLECTION_NAME: string = process.env.COLLECTION_NAME as string;

const entitySchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
  },
}, {
  strict: false,
  timestamps: true,
  collection: COLLECTION_NAME,
});

entitySchema.index({ type: 1 });

const Entity = mongoose.models[COLLECTION_NAME] || mongoose.model(COLLECTION_NAME, entitySchema);

export default Entity;
