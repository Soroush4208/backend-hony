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

const blogSchema = new Schema(
	{
		title: { type: String, required: true, trim: true },
		slug: { type: String, required: true, unique: true },
		content: { type: String, required: true },
		coverImage: { type: String, default: "" },
		tags: { type: [String], default: [] },
		published: { type: Boolean, default: false },
		views: { type: Number, default: 0 },
	},
	schemaOptions
);

const Blog = model("Blog", blogSchema);

module.exports = Blog;
