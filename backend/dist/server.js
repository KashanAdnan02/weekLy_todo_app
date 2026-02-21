"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const db_1 = require("./config/db");
const env_1 = require("./config/env");
async function bootstrap() {
    await (0, db_1.connectDb)();
    app_1.app.listen(env_1.env.port, () => {
        console.log(`Backend listening on ${env_1.env.port}`);
    });
}
bootstrap().catch((error) => {
    console.error(error);
    process.exit(1);
});
