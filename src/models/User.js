const { Schema, model } = require("mongoose");

const USER_ROLES = ["customer", "admin", "editor"];

const notificationSchema = new Schema(
	{
		title: { type: String, required: true, trim: true },
		message: { type: String, required: true, trim: true },
		type: {
			type: String,
			enum: ["system", "order", "promo", "custom"],
			default: "system",
		},
		actionLink: { type: String, default: "" },
		read: { type: Boolean, default: false },
	},
	{ _id: true, timestamps: { createdAt: true, updatedAt: false } }
);

const schemaOptions = {
	timestamps: true,
	versionKey: false,
	toJSON: {
		virtuals: true,
		transform: (_, ret) => {
			ret.id = ret._id.toString();
			delete ret._id;
			delete ret.password;
			return ret;
		},
	},
	toObject: {
		virtuals: true,
		transform: (_, ret) => {
			ret.id = ret._id.toString();
			delete ret._id;
			delete ret.password;
			return ret;
		},
	},
};

const userSchema = new Schema(
	{
		name: { type: String, required: true, trim: true },
		email: {
			type: String,
			required: true,
			trim: true,
			lowercase: true,
			unique: true,
		},
		password: { type: String, required: true },
		phone: { type: String, default: "" },
		address: { type: String, default: "" },
		addresses: [
			{
				label: { type: String, default: "" },
				address: { type: String, required: true, trim: true },
				phone: { type: String, default: "" },
				_id: { type: Schema.Types.ObjectId, auto: true },
			},
		],
		role: { type: String, enum: USER_ROLES, default: "customer" },
		wishlist: [{ type: Schema.Types.ObjectId, ref: "Product" }],
		notifications: { type: [notificationSchema], default: [] },
	},
	schemaOptions
);

userSchema.index({ email: 1 }, { unique: true });

const User = model("User", userSchema);

module.exports = User;
module.exports.USER_ROLES = USER_ROLES;
