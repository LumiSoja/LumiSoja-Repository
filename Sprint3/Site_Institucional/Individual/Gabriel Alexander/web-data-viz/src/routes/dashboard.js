var express = require("express");
var router = express.Router();

var dashboardController = require("../controllers/dashboardController");

router.get("/fazendas", function (req, res) {
    dashboardController.listarFazendas(req, res);
});

router.get("/resumo/:idFazenda", function (req, res) {
    dashboardController.buscarResumo(req, res);
});

router.get("/setores/:idFazenda", function (req, res) {
    dashboardController.listarSetores(req, res);
});

router.get("/distribuicao/:idFazenda", function (req, res) {
    dashboardController.listarDistribuicao(req, res);
});

router.get("/sensores/:idFazenda", function (req, res) {
    dashboardController.listarSensores(req, res);
});

router.get("/historico/:idFazenda", function (req, res) {
    dashboardController.buscarHistorico(req, res);
});

router.get("/sensoresInativos/:idFazenda", function (req, res){
    dashboardController.pegarDados_sensoresInativos(req, res)
})

router.get("/piorLeitura/:idFazenda", function (req, res) {
    dashboardController.pegarDados_piorLeitura(req, res)
})

module.exports = router;
