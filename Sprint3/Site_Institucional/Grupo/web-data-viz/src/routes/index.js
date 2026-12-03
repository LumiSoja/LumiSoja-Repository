var express = require("express");
var router = express.Router();

let chamadoController = require("../controllers/chamadoController");

router.get("/", function (req, res) {
    res.render("index");
});

router.post("/criarChamado", function(req, res) {
    chamadoController.criarChamado(req, res);
});

// Novo endpoint que terá como rota o endereço web para criação de issues, não sei ao certo os parâmetros ou se ele substitui o "/criarChamado"
// router.post("/enviarChamadoAoJira", function(req, res) {
//     chamadoController.(req, res);
// });

module.exports = router;