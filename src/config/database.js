const mongoose = require("mongoose");

const DEFAULT_URI = "mongodb://127.0.0.1:27017/honey_shop";

async function connectDatabase() {
	const uri = process.env.MONGODB_URI || DEFAULT_URI;

	mongoose.set("strictQuery", true);

	try {
		await mongoose.connect(uri, { autoIndex: true });
		// eslint-disable-next-line no-console
		console.log("[database] Connected to MongoDB");
	} catch (error) {
		// eslint-disable-next-line no-console
		console.error("[database] Connection error", error);
		throw error;
	}
}

module.exports = connectDatabase;
