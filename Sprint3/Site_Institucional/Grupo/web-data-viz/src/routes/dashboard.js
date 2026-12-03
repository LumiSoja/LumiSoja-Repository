var express = require("express");
var router = express.Router();

var dashboardController = require("../controllers/dashboardController");

router.get("/sensoresInativos/:idFazenda", function (req, res){
    dashboardController.pegarDados_sensoresInativos(req, res)
})

router.get("/piorLeitura/:idFazenda", function (req, res) {
    dashboardController.pegarDados_piorLeitura(req, res)
})

router.get("/produtividadeSetor/:idFazenda", function (req, res) {
    dashboardController.pegarDados_produtividadeSetor(req, res)
})

router.get("/perdaLucro/:idFazenda", function (req, res) {
    dashboardController.pegarDados_perdaLucro(req, res)
})

module.exports = router;