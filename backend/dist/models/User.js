"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const userSchema = new mongoose_1.default.Schema({
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    username: { type: String, required: true, trim: true, minlength: 2 },
    age: { type: Number, required: true, min: 1 },
    provider: {
        type: String,
        enum: ["credentials", "google", "github"],
        required: true,
        default: "credentials",
    },
    passwordHash: { type: String },
}, { timestamps: true });
exports.User = mongoose_1.default.models.User || mongoose_1.default.model("User", userSchema);
