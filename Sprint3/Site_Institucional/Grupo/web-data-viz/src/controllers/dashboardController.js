var dashboardModel = require("../models/dashboardModel")

function obterEmpresaAtual(req) {
    var empresa = Number(req.headers["x-fk-empresa"])
    return Number.isNaN(empresa) ? null : empresa
}

function idFazendaValido(idFazenda) {
    return idFazenda === "todas" || !Number.isNaN(Number(idFazenda))
}

function pegarDados_sensoresInativos(req, res) {

    var idFazenda = req.params.idFazenda

    var fkEmpresa = obterEmpresaAtual(req)

    if (fkEmpresa === null) {
        res.status(400).json({ mensagem: "FK_EMPRESA ausente ou inválido." })
        return
    }

    if (!idFazendaValido(idFazenda)) {
        res.status(400).json({ mensagem: "idFazenda inválido." })
        return
    }

    dashboardModel.pegarDados_sensoresInativos(idFazenda, fkEmpresa).then(function (resultado) {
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

    var fkEmpresa = obterEmpresaAtual(req)

    if (fkEmpresa === null) {
        res.status(400).json({ mensagem: "FK_EMPRESA ausente ou inválido." })
        return
    }

    if (!idFazendaValido(idFazenda)) {
        res.status(400).json({ mensagem: "idFazenda inválido." })
        return
    }

    dashboardModel.pegarDados_perdaLucro(idFazenda, fkEmpresa).then(function (resultado) {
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

    var fkEmpresa = obterEmpresaAtual(req)

    if (fkEmpresa === null) {
        res.status(400).json({ mensagem: "FK_EMPRESA ausente ou inválido." })
        return
    }

    if (!idFazendaValido(idFazenda)) {
        res.status(400).json({ mensagem: "idFazenda inválido." })
        return
    }
    
    dashboardModel.pegarDados_piorLeitura(idFazenda, fkEmpresa).then(function (resultado){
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

    var fkEmpresa = obterEmpresaAtual(req)

    if (fkEmpresa === null) {
        res.status(400).json({ mensagem: "FK_EMPRESA ausente ou inválido." })
        return
    }

    if (!idFazendaValido(idFazenda)) {
        res.status(400).json({ mensagem: "idFazenda inválido." })
        return
    }
    
    dashboardModel.pegarDados_produtividadeSetor(idFazenda, fkEmpresa).then(function (resultado){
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

function listarFazendas(req, res) {
    
    var fkEmpresa = obterEmpresaAtual(req)

    if (fkEmpresa === null) {
        res.status(400).json({ mensagem: "FK_EMPRESA ausente ou inválido." })
        return
    }

    dashboardModel.listarFazendasPorEmpresa(fkEmpresa).then(function (resultado) {
        res.status(200).json(resultado)
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao listar fazendas: ", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

function listarSensores(req, res) {
    
    var idFazenda = req.params.idFazenda
    var fkEmpresa = obterEmpresaAtual(req)

    if (fkEmpresa === null) {
        res.status(400).json({ mensagem: "FK_EMPRESA ausente ou inválido." })
        return
    }

    if (!idFazendaValido(idFazenda)) {
        res.status(400).json({ mensagem: "idFazenda inválido." })
        return
    }

    dashboardModel.listarSensoresPorEmpresaEFazenda(idFazenda, fkEmpresa).then(function (resultado) {
        res.status(200).json(resultado)
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao listar sensores: ", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

function pegarDados_distribuicaoGrafico(req, res) {
    var idFazenda = req.params.idFazenda
    var fkEmpresa = obterEmpresaAtual(req)

    if (fkEmpresa === null) {
        res.status(400).json({ mensagem: "FK_EMPRESA ausente ou inválido." })
        return
    }

    if (!idFazendaValido(idFazenda)) {
        res.status(400).json({ mensagem: "idFazenda inválido." })
        return
    }

    dashboardModel.pegarDados_distribuicaoGrafico(idFazenda, fkEmpresa).then(function (resultado) {
        res.status(200).json(resultado)
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar distribuicao para o gráfico: ", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

module.exports = {

    pegarDados_sensoresInativos,
    pegarDados_piorLeitura,
    pegarDados_produtividadeSetor,
    pegarDados_perdaLucro,
    listarFazendas,
    listarSensores,
    pegarDados_distribuicaoGrafico
}
