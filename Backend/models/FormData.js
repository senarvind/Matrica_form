import mongoose from "mongoose";

const formSchema = new mongoose.Schema({
  FullName: String,
  Email: String,
  Mobile: String,
  Company: String,
  Role: String,
  Address: String,
  City: String,
  State: String,
  PinCode: String,
  Date: String,
  Remarks: String,
}, { timestamps: true });

export default mongoose.model("FormData", formSchema);
