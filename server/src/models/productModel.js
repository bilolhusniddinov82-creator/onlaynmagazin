import mongoose from "mongoose";

let productSchema = new mongoose.Schema(
  {

    img_url:{ type: String,
        required: true,
     },
    title: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,},
  
    desc: {
      type: String,
      required: true,
    },
  
  },
  { timestamps: true },
);

let Product = mongoose.model("product", productSchema);

export default Product   ;
