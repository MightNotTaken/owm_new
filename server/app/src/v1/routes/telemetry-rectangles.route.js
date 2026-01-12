"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var controllers_1 = require("../controllers");
var router = (0, express_1.Router)();
router.get('/', controllers_1.listRectangles);
router.post('/', controllers_1.addRectangle);
router.put('/:id', controllers_1.updateRectangle);
router.delete('/:id', controllers_1.deleteRectangle);
exports.default = router;
//# sourceMappingURL=telemetry-rectangles.route.js.map