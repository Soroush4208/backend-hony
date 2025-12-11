const { Schema, model, Types } = require("mongoose");

const ORDER_STATUSES = [
	"pending",
	"paid",
	"processing",
	"shipped",
	"delivered",
	"cancelled",
];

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

const itemSchema = new Schema(
	{
		productId: { type: Types.ObjectId, ref: "Product", required: true },
		productName: { type: String, required: true },
		unitPrice: { type: Number, required: true },
		quantity: { type: Number, required: true, min: 1 },
	},
	{ _id: false }
);

const orderSchema = new Schema(
	{
		userId: { type: Types.ObjectId, ref: "User", required: true },
		items: {
			type: [itemSchema],
			required: true,
			validate: [(val) => val.length > 0, "Items required"],
		},
		total: { type: Number, required: true, min: 0 },
		status: { type: String, enum: ORDER_STATUSES, default: "pending" },
		notes: { type: String, default: "" },
		shippingAddress: { type: String, default: "" },
	},
	schemaOptions
);

const Order = model("Order", orderSchema);

module.exports = Order;
module.exports.ORDER_STATUSES = ORDER_STATUSES;
