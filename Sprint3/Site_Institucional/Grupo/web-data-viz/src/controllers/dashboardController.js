var dashboardModel = require("../models/dashboardModel")

function pegarDados_sensoresInativos(req, res) {

    var idFazenda = req.params.idFazenda

    dashboardModel.pegarDados_sensoresInativos(idFazenda).then(function (resultado) {
        if (resultado.length > 0) {
            res.status(200).json(resultado[0]);
        } else {
            res.status(204).send("Nenhum resultado encontrado!")
        }
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar os dados: ", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

function pegarDados_perdaLucro(req, res) {

    var idFazenda = req.params.idFazenda

    dashboardModel.pegarDados_perdaLucro(idFazenda).then(function (resultado) {
        if (resultado.length > 0) {
            res.status(200).json(resultado[0]);
        } else {
            res.status(204).send("Nenhum resultado encontrado!")
        }
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar os dados: ", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

function pegarDados_piorLeitura(req, res) {

    var idFazenda = req.params.idFazenda
    
    dashboardModel.pegarDados_piorLeitura(idFazenda).then(function (resultado){
        if (resultado.length > 0) {
            res.status(200).json(resultado[0]);
        } else {
            res.status(204).send("Nenhum resultado encontrado!")
        }
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar os dados: ", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}


function pegarDados_produtividadeSetor(req, res) {

    var idFazenda = req.params.idFazenda
    
    dashboardModel.pegarDados_produtividadeSetor(idFazenda).then(function (resultado){
        if (resultado.length > 0) {
            res.status(200).json(resultado);
        } else {
            res.status(204).send("Nenhum resultado encontrado!")
        }
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar os dados: ", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

module.exports = {

    pegarDados_sensoresInativos,
    pegarDados_piorLeitura,
    pegarDados_produtividadeSetor,
    pegarDados_perdaLucro
}