var express = require("express");
var router = express.Router();

var dashboardController = require("../controllers/dashboardController");

router.get("/sensoresInativos/:idFazenda", function (req, res){
    dashboardController.pegarDados_sensoresInativos(req, res)
}) 

module.exports = router;