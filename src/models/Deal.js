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

const dealSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    title: { type: String, default: "" },
    discountPercent: { type: Number, min: 0, max: 100, default: 0 },
    dealPrice: { type: Number },
    expiresAt: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  schemaOptions
);

const Deal = model("Deal", dealSchema);

module.exports = Deal;

