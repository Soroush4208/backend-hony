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

const contactMessageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    subject: { type: String, default: "", trim: true },
    message: { type: String, required: true, trim: true },
    phone: { type: String, default: "", trim: true },
    status: { 
      type: String, 
      enum: ["new", "read", "replied", "archived"], 
      default: "new" 
    },
    repliedAt: { type: Date },
    replyMessage: { type: String, default: "" }
  },
  schemaOptions
);

const ContactMessage = model("ContactMessage", contactMessageSchema);

module.exports = ContactMessage;

