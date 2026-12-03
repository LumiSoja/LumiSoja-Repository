var dashboardModel = require("../models/dashboardModel")

function listarFazendas(req, res) {
    var idFazenda = req.query.idFazenda || "todas";
    var setor = req.query.setor || "todos";

    dashboardModel.listarFazendas(idFazenda, setor).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar as fazendas: ", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

function buscarResumo(req, res) {
    var idFazenda = req.params.idFazenda || "todas";
    var setor = req.query.setor || "todos";

    dashboardModel.buscarResumo(idFazenda, setor).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar o resumo da dashboard: ", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

function listarSetores(req, res) {
    var idFazenda = req.params.idFazenda || "todas";
    var setor = req.query.setor || "todos";

    dashboardModel.listarSetores(idFazenda, setor).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar os setores: ", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

function listarDistribuicao(req, res) {
    var idFazenda = req.params.idFazenda || "todas";
    var setor = req.query.setor || "todos";

    dashboardModel.listarDistribuicao(idFazenda, setor).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar a distribuição da dashboard: ", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

function listarSensores(req, res) {
    var idFazenda = req.params.idFazenda || "todas";
    var setor = req.query.setor || "todos";
    var status = req.query.status || "todos";

    dashboardModel.listarSensores(idFazenda, setor, status).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar os sensores da dashboard: ", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

function buscarHistorico(req, res) {
    var idFazenda = req.params.idFazenda || "todas";
    var setor = req.query.setor || "todos";
    var janela = req.query.janela || 60;

    dashboardModel.buscarHistorico(idFazenda, setor, janela).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar o histórico da dashboard: ", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

function pegarDados_sensoresInativos(req, res) {

    var idFazenda = req.params.idFazenda
    var setor = req.query.setor || "todos";

    dashboardModel.buscarResumo(idFazenda, setor).then(function (resultado) {
        res.status(200).json({
            setores_inativos: resultado.setoresInativos,
            sensores_ativos: resultado.sensoresAtivos,
            sensores_desativados: resultado.sensoresDesativados,
            sensores_com_leitura: resultado.sensoresComLeitura
        });
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar os dados: ", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

function pegarDados_piorLeitura(req, res) {

    var idFazenda = req.params.idFazenda
    var setor = req.query.setor || "todos";

    dashboardModel.buscarResumo(idFazenda, setor).then(function (resultado){
        if (resultado.piorLeituraLux === null) {
            res.status(200).json({
                pior_leitura: null,
                setor: null,
                fazenda: null,
                situacao: "sem_dados",
                data_hora: null
            });
            return;
        }

        res.status(200).json({
            pior_leitura: resultado.piorLeituraLux,
            setor: resultado.piorLeituraSetor,
            fazenda: resultado.piorLeituraFazenda,
            situacao: resultado.situacaoGeral,
            data_hora: resultado.ultimaCaptura
        });
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar os dados: ", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

module.exports = {
    listarFazendas,
    buscarResumo,
    listarSetores,
    listarDistribuicao,
    listarSensores,
    buscarHistorico,
    pegarDados_sensoresInativos,
    pegarDados_piorLeitura
}
