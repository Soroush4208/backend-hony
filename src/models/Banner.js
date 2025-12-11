const { Schema, model } = require("mongoose");

const schemaOptions = {
  timestamps: true,
  versionKey: false,
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      ret.id = ret._id.toString();
      delete ret._id;
      return ret;
    },
  },
  toObject: {
    virtuals: true,
    transform: (_, ret) => {
      ret.id = ret._id.toString();
      delete ret._id;
      return ret;
    },
  },
};

const bannerSchema = new Schema(
  {
    title: { type: String, default: "" },
    subtitle: { type: String, default: "" },
    image: { type: String, required: true },
    link: { type: String, default: "" },
    placement: {
      type: String,
      enum: ["hero", "promo", "grid", "mini"],
      default: "hero",
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  schemaOptions
);

const Banner = model("Banner", bannerSchema);

module.exports = Banner;

