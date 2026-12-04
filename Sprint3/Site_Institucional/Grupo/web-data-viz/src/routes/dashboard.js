var express = require("express");
var router = express.Router();

var dashboardController = require("../controllers/dashboardController");

function obterPerfilAtual(req) {
    var perfil = Number(req.headers["x-perfil-acesso"]);
    return Number.isNaN(perfil) ? null : perfil;
}

function obterEmpresaAtual(req) {
    var empresa = Number(req.headers["x-fk-empresa"]);
    return Number.isNaN(empresa) ? null : empresa;
}

router.use(function (req, res, next) {
    
    var perfilAtual = obterPerfilAtual(req);
    var empresaAtual = obterEmpresaAtual(req);

    if ((perfilAtual === 2 || perfilAtual === 3 || perfilAtual === 4 || perfilAtual === 5) && empresaAtual !== null) {
        next();
        return;
    }

    if (empresaAtual === null) {
        res.status(400).json({ mensagem: "FK_EMPRESA ausente ou inválido no cabeçalho." });
        return;
    }

    res.status(403).json({ mensagem: "Voce nao tem permissao para acessar a dashboard." });
});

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

router.get("/fazendas", function (req, res) {
    dashboardController.listarFazendas(req, res)
})

router.get("/sensores/:idFazenda", function (req, res) {
    dashboardController.listarSensores(req, res)
})

router.get("/distribuicao/:idFazenda", function (req, res) {
    dashboardController.pegarDados_distribuicaoGrafico(req, res)
})

module.exports = router;
