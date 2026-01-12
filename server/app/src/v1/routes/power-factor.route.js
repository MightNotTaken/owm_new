"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var controllers_1 = require("../controllers");
var router = (0, express_1.Router)();
router.get('/', controllers_1.listPowerFactor);
router.get('/aggregate', controllers_1.listPowerFactor);
router.get('/difference', controllers_1.listPowerFactorDifference);
exports.default = router;
//# sourceMappingURL=power-factor.route.js.map