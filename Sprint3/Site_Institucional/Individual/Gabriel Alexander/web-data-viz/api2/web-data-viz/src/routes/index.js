var express = require("express");
var router = express.Router();

let chamadoController = require("../controllers/chamadoController");

router.get("/", function (req, res) {
    res.render("index");
});

router.post("/criarChamado", function(req, res) {
    chamadoController.criarChamado(req, res);
});

module.exports = router;