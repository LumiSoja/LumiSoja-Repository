var express = require("express");
var router = express.Router();
var adminController = require("../controllers/adminController");

function obterPerfilAtual(req) {
    var perfil = Number(req.headers["x-perfil-acesso"]);
    return Number.isNaN(perfil) ? null : perfil;
}

router.use(function (req, res, next) {
    var perfilAtual = obterPerfilAtual(req);

    if (perfilAtual === 2 || perfilAtual === 4 || perfilAtual === 5) {
        next();
        return;
    }

    res.status(403).json({ mensagem: "Voce nao tem permissao para acessar a administracao." });
});

router.get("/perfis", function (req, res) {
    adminController.listarPerfis(req, res);
});

router.get("/usuarios", function (req, res) {
    adminController.listarUsuarios(req, res);
});

router.post("/usuarios", function (req, res) {
    adminController.cadastrarUsuario(req, res);
});

router.patch("/usuarios/:id/acesso", function (req, res) {
    adminController.atualizarAcesso(req, res);
});

router.patch("/usuarios/:id", function (req, res) {
    adminController.editarUsuario(req, res);
});

router.delete("/usuarios/:id", function (req, res) {
    adminController.excluirUsuario(req, res);
});

router.get("/empresas", function (req, res) {
    adminController.listarEmpresas(req, res);
});

router.post("/empresas", function (req, res) {
    adminController.cadastrarEmpresa(req, res);
});

router.patch("/empresas/:id", function (req, res) {
    adminController.editarEmpresa(req, res);
});

router.delete("/empresas/:id", function (req, res) {
    adminController.excluirEmpresa(req, res);
});

router.get("/fazendas", function (req, res) {
    adminController.listarFazendas(req, res);
});

router.post("/fazendas", function (req, res) {
    adminController.cadastrarFazenda(req, res);
});

router.patch("/fazendas/:id", function (req, res) {
    adminController.editarFazenda(req, res);
});

router.delete("/fazendas/:id", function (req, res) {
    adminController.excluirFazenda(req, res);
});

module.exports = router;
