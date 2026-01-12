"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var controllers_1 = require("../controllers");
var router = (0, express_1.Router)();
router.get('/', controllers_1.listVoltageNeutral);
router.get('/aggregate', controllers_1.listVoltageNeutral);
router.get('/difference', controllers_1.listVoltageNeutralDifference);
exports.default = router;
//# sourceMappingURL=voltage-neutral.route.js.map