"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var controllers_1 = require("../controllers");
var router = (0, express_1.Router)();
router.get('/', controllers_1.listPower);
router.get('/aggregate', controllers_1.listPower);
router.get('/difference', controllers_1.listPowerDifference);
exports.default = router;
//# sourceMappingURL=power.route.js.map