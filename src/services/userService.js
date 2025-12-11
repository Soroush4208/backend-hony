const bcrypt = require("bcryptjs");
const { createHttpError } = require("../utils/httpError");
const User = require("../models/User");
const Product = require("../models/Product");

const allowedRoles = ["customer", "admin", "editor"];
const SALT_ROUNDS = 10;

function sanitizeUser(user) {
	if (!user) return user;
	const plain = user.toObject ? user.toObject() : user;
	const { password, ...safeUser } = plain;
	if (Array.isArray(safeUser.wishlist)) {
		safeUser.wishlist = safeUser.wishlist.map((item) =>
			item?.id || item?._id ? String(item.id || item._id) : item
		);
	}
	return safeUser;
}

const normalizeProduct = (product) => {
	if (!product) return null;
	const plain = product.toObject ? product.toObject() : product;
	return {
		...plain,
		id: plain.id || plain._id?.toString(),
		image: plain.images?.[0] || plain.image || "",
	};
};

const normalizeNotification = (notification) => {
	if (!notification) return null;
	const plain = notification.toObject ? notification.toObject() : notification;
	return {
		id: plain.id || plain._id?.toString(),
		title: plain.title,
		message: plain.message,
		type: plain.type || "system",
		actionLink: plain.actionLink || "",
		read: Boolean(plain.read),
		createdAt: plain.createdAt,
	};
};

async function ensureProduct(productId) {
	if (!productId) {
		throw createHttpError(400, "شناسه محصول الزامی است");
	}
	const product = await Product.findById(productId);
	if (!product) {
		throw createHttpError(404, "محصولی با این شناسه یافت نشد");
	}
	return product;
}

function validateEmail(email) {
	if (!email) {
		throw createHttpError(400, "ایمیل الزامی است");
	}
	const normalized = String(email).trim().toLowerCase();
	const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	if (!regex.test(normalized)) {
		throw createHttpError(400, "فرمت ایمیل نامعتبر است");
	}
	return normalized;
}

function validatePassword(password) {
	if (!password || password.length < 6) {
		throw createHttpError(400, "رمز عبور باید حداقل ۶ کاراکتر باشد");
	}
	return password;
}

function normalizeRole(role = "customer") {
	const normalized = String(role).toLowerCase();
	if (!allowedRoles.includes(normalized)) {
		throw createHttpError(
			400,
			`نقش باید یکی از موارد زیر باشد: ${allowedRoles.join(", ")}`
		);
	}
	return normalized;
}

async function hashPassword(password) {
	return bcrypt.hash(password, SALT_ROUNDS);
}

async function getUserRecordById(id) {
	const user = await User.findById(id);
	if (!user) {
		throw createHttpError(404, `کاربری با شناسه ${id} یافت نشد`);
	}
	return user;
}

async function findUserByEmail(email) {
	const normalizedEmail = validateEmail(email);
	return User.findOne({ email: normalizedEmail });
}

async function listUsers() {
	const users = await User.find().sort({ createdAt: -1 }).lean();
	return users.map(sanitizeUser);
}

async function getUserById(id) {
	const user = await User.findById(id).lean();
	if (!user) {
		throw createHttpError(404, `کاربری با شناسه ${id} یافت نشد`);
	}
	return sanitizeUser(user);
}

async function createUser(payload) {
	const {
		name,
		email,
		password,
		phone = "",
		address = "",
		role = "customer",
	} = payload;
	if (!name) {
		throw createHttpError(400, "نام الزامی است");
	}

	const normalizedEmail = validateEmail(email);
	const normalizedRole = normalizeRole(role);
	const safePassword = validatePassword(password);

	const emailExists = await User.exists({ email: normalizedEmail });

	if (emailExists) {
		throw createHttpError(409, "کاربری با این ایمیل قبلاً ثبت شده است");
	}

	const user = await User.create({
		name: name.trim(),
		email: normalizedEmail,
		phone,
		address,
		role: normalizedRole,
		password: await hashPassword(safePassword),
	});

	return sanitizeUser(user);
}

function normalizeAddresses(addresses) {
	if (!Array.isArray(addresses)) return undefined;
	const cleaned = addresses
		.map((item) => {
			if (!item || !item.address) return null;
			return {
				_id: item._id,
				label: item.label ? String(item.label).trim() : "",
				address: String(item.address).trim(),
				phone: item.phone ? String(item.phone).trim() : "",
			};
		})
		.filter(Boolean);
	return cleaned;
}

async function updateUser(id, payload) {
	const user = await User.findById(id);

	if (!user) {
		throw createHttpError(404, `User with id ${id} not found`);
	}

	const updatedFields = { ...payload };

	if (updatedFields.email && updatedFields.email !== user.email) {
		const normalizedEmail = validateEmail(updatedFields.email);
		const emailExists = await User.exists({
			email: normalizedEmail,
			_id: { $ne: id },
		});
		if (emailExists) {
			throw createHttpError(409, "کاربری با این ایمیل قبلاً ثبت شده است");
		}
		updatedFields.email = normalizedEmail;
	}

	if (updatedFields.role) {
		updatedFields.role = normalizeRole(updatedFields.role);
	}

	if (updatedFields.password) {
		validatePassword(updatedFields.password);
		updatedFields.password = await hashPassword(updatedFields.password);
	}

	if (typeof updatedFields.addresses !== "undefined") {
		const normalizedAddresses = normalizeAddresses(updatedFields.addresses);
		if (normalizedAddresses) {
			updatedFields.addresses = normalizedAddresses;
		} else {
			delete updatedFields.addresses;
		}
	}

	Object.assign(user, updatedFields);

	await user.save();
	return sanitizeUser(user);
}

async function deleteUser(id) {
	const result = await User.findByIdAndDelete(id);

	if (!result) {
		throw createHttpError(404, `کاربری با شناسه ${id} یافت نشد`);
	}

	return true;
}

async function getWishlist(userId) {
	const user = await User.findById(userId).populate("wishlist");
	if (!user) {
		throw createHttpError(404, `کاربری با شناسه ${userId} یافت نشد`);
	}
	const items = Array.isArray(user.wishlist) ? user.wishlist : [];
	return items.map(normalizeProduct).filter(Boolean);
}

async function addToWishlist(userId, productId) {
	const product = await ensureProduct(productId);
	const user = await User.findById(userId);
	if (!user) {
		throw createHttpError(404, `کاربری با شناسه ${userId} یافت نشد`);
	}
	const exists = user.wishlist.some(
		(id) => id.toString() === product.id.toString()
	);
	if (!exists) {
		user.wishlist.push(product._id || product.id);
		await user.save();
	}
	return getWishlist(userId);
}

async function removeFromWishlist(userId, productId) {
	const user = await User.findById(userId);
	if (!user) {
		throw createHttpError(404, `کاربری با شناسه ${userId} یافت نشد`);
	}
	user.wishlist = user.wishlist.filter(
		(id) => id.toString() !== String(productId)
	);
	await user.save();
	return getWishlist(userId);
}

async function listNotifications(userId) {
	const user = await User.findById(userId).lean();
	if (!user) {
		throw createHttpError(404, `کاربری با شناسه ${userId} یافت نشد`);
	}
	const notifications = Array.isArray(user.notifications)
		? user.notifications
		: [];
	return notifications
		.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
		.map(normalizeNotification)
		.filter(Boolean);
}

async function createNotification(userId, payload) {
	const { title, message, type = "custom", actionLink = "" } = payload || {};
	if (!title || !message) {
		throw createHttpError(400, "عنوان و متن اعلان الزامی است");
	}
	const user = await User.findById(userId);
	if (!user) {
		throw createHttpError(404, `کاربری با شناسه ${userId} یافت نشد`);
	}
	user.notifications.unshift({
		title: title.trim(),
		message: message.trim(),
		type,
		actionLink,
	});
	user.notifications = user.notifications.slice(0, 100);
	await user.save();
	return listNotifications(userId);
}

async function markNotificationRead(userId, notificationId, read = true) {
	const user = await User.findById(userId);
	if (!user) {
		throw createHttpError(404, `کاربری با شناسه ${userId} یافت نشد`);
	}
	const notification = user.notifications.id(notificationId);
	if (!notification) {
		throw createHttpError(404, "اعلان مورد نظر یافت نشد");
	}
	notification.read = read;
	await user.save();
	return listNotifications(userId);
}

async function deleteNotification(userId, notificationId) {
	const user = await User.findById(userId);
	if (!user) {
		throw createHttpError(404, `کاربری با شناسه ${userId} یافت نشد`);
	}
	const notification = user.notifications.id(notificationId);
	if (!notification) {
		throw createHttpError(404, "اعلان مورد نظر یافت نشد");
	}
	notification.deleteOne();
	await user.save();
	return listNotifications(userId);
}

module.exports = {
	listUsers,
	getUserById,
	createUser,
	updateUser,
	deleteUser,
	findUserByEmail,
	getUserRecordById,
	sanitizeUser,
	getWishlist,
	addToWishlist,
	removeFromWishlist,
	listNotifications,
	createNotification,
	markNotificationRead,
	deleteNotification,
};
