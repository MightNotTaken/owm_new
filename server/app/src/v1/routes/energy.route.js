"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var controllers_1 = require("../controllers");
var router = (0, express_1.Router)();
router.get('/', controllers_1.listEnergy);
router.get('/aggregate', controllers_1.listEnergy);
router.get('/difference', controllers_1.listEnergyDifference);
exports.default = router;
//# sourceMappingURL=energy.route.js.map