"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var controllers_1 = require("../controllers");
var router = (0, express_1.Router)();
router.get('/', controllers_1.listWater);
router.get('/aggregate', controllers_1.listWater);
router.get('/difference', controllers_1.listWaterDifference);
exports.default = router;
//# sourceMappingURL=water.route.js.map