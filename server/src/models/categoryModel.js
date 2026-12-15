import mongoose from "mongoose";

let categorySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
  
    desc: {
      type: String,
      required: true,
    },
  
  },
  { timestamps: true },
);

let Category = mongoose.model("category", categorySchema);

export default Category;
