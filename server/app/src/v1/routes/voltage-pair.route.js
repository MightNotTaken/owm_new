"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var controllers_1 = require("../controllers");
var router = (0, express_1.Router)();
router.get('/', controllers_1.listVoltagePair);
router.get('/aggregate', controllers_1.listVoltagePair);
router.get('/difference', controllers_1.listVoltagePairDifference);
exports.default = router;
//# sourceMappingURL=voltage-pair.route.js.map