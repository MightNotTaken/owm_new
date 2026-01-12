"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var controllers_1 = require("../controllers");
var router = (0, express_1.Router)();
router.get('/', controllers_1.listTypes);
router.post('/', controllers_1.saveType);
router.put('/:id', controllers_1.updateType);
router.delete('/:name', controllers_1.deleteType);
exports.default = router;
//# sourceMappingURL=telemetry-rectangle-types.route.js.map