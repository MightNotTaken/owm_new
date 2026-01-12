"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var controllers_1 = require("../controllers");
var router = (0, express_1.Router)();
router.get('/', controllers_1.listDevices);
router.get('/:mac/data', controllers_1.getDeviceDataByMac);
exports.default = router;
//# sourceMappingURL=devices.route.js.map