"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.days = exports.Todo = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const days = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
];
exports.days = days;
const todoSchema = new mongoose_1.default.Schema({
    userId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    dayOfWeek: { type: String, enum: days, required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    time: { type: String, required: true },
    isDone: { type: Boolean, default: false },
}, { timestamps: true });
exports.Todo = mongoose_1.default.models.Todo || mongoose_1.default.model("Todo", todoSchema);
