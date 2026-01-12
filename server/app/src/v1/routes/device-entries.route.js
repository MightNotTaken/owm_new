"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var controllers_1 = require("../controllers");
var router = (0, express_1.Router)();
router.get('/', controllers_1.listDeviceEntries);
exports.default = router;
//# sourceMappingURL=device-entries.route.js.map