"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireUser = requireUser;
const providers = new Set(["credentials", "google", "github"]);
function requireUser(req, res, next) {
    const email = req.header("x-user-email");
    const provider = req.header("x-user-provider")?.toLowerCase();
    if (!email) {
        return res.status(401).json({ message: "Missing user context" });
    }
    req.user = {
        email: email.toLowerCase(),
        provider: providers.has(provider ?? "") ? provider : undefined,
    };
    next();
}
