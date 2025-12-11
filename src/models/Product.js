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

const productSchema = new Schema(
	{
		name: { type: String, required: true, trim: true },
		description: { type: String, default: "" },
		shortDescription: { type: String, default: "" },
		price: { type: Number, required: true, min: 0 },
		originalPrice: { type: Number, min: 0 },
		discount: { type: Number, default: 0, min: 0, max: 100 },
		images: { type: [String], default: [] },
		stock: { type: Number, default: 0, min: 0 },
		tags: { type: [String], default: [] },
		unit: { type: String, default: "jar" },
		specifications: { type: Map, of: String, default: {} },
		features: { type: [String], default: [] },
		warranty: { type: String, default: "" },
		shippingInfo: { type: String, default: "" },
		returnPolicy: { type: String, default: "" },
		category: { type: String, default: "" },
		brand: { type: String, default: "" },
		sku: { type: String, default: "" },
		weight: { type: String, default: "" },
		dimensions: { type: String, default: "" },
		material: { type: String, default: "" },
		countryOfOrigin: { type: String, default: "" },
		model: { type: String, default: "" },
		color: { type: String, default: "" },
		size: { type: String, default: "" },
		variants: [{
			name: String,
			value: String,
			price: Number,
			stock: Number,
			sku: String,
			image: String
		}],
		relatedProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
		isAvailable: { type: Boolean, default: true },
		isFeatured: { type: Boolean, default: false },
		rating: { type: Number, default: 0, min: 0, max: 5 },
		reviewCount: { type: Number, default: 0 },
		salesCount: { type: Number, default: 0 },
		metaTitle: { type: String, default: "" },
		metaDescription: { type: String, default: "" }
	},
	schemaOptions
);

const Product = model("Product", productSchema);

module.exports = Product;
