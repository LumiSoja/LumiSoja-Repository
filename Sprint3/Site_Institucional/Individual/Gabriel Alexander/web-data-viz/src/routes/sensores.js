var express = require("express");
var router = express.Router();

var sensorController = require("../controllers/sensorController");

router.post("/leituras", function (req, res) {
    sensorController.cadastrarLeitura(req, res);
});

module.exports = router;
