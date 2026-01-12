"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestLogger = void 0;
var requestLogger = function (_req, _res, next) {
    console.log("[request] ".concat(new Date().toISOString(), " ").concat(_req.method, " ").concat(_req.originalUrl));
    next();
};
exports.requestLogger = requestLogger;
//# sourceMappingURL=index.js.map