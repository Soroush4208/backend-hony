const { Schema, model } = require('mongoose');

const adSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '' },
    description: { type: String, default: '' },
    image: { type: String, required: true },
    ctaLabel: { type: String, default: 'مشاهده' },
    ctaLink: { type: String, default: '/' },
    placement: {
      type: String,
      enum: ['hero', 'sidebar', 'footer', 'carousel'],
      default: 'hero'
    },
    active: { type: Boolean, default: true },
    priority: { type: Number, default: 1 },
    startAt: { type: Date },
    endAt: { type: Date }
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      }
    },
    toObject: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      }
    }
  }
);

const Ad = model('Ad', adSchema);

module.exports = Ad;

