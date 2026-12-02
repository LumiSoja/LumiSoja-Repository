var database = require("../database/config");

function pegarDados_sensoresInativos(idFazenda) {

    if(idFazenda == 'todas') {

        var instrucaoSql = `SELECT
                        COUNT(DISTINCT ativo) AS setores_inativos
                        FROM sensor
                        WHERE ativo = 0`
    }

    else {

        var instrucaoSql = `SELECT
                        setores_inativos
                        FROM vw_kpi_inativos
                        WHERE fazenda_id = ${idFazenda}`
    }

    return database.executar(instrucaoSql);     
}

function pegarDados_piorLeitura(idFazenda) {

    if(idFazenda == 'todas') {

        var instrucaoSql = `SELECT
                        lux AS pior_leitura,
                        setor,
                        nome_fazenda AS fazenda,
                        situacao
                        FROM vw_kpi_discrepancia
                        LIMIT 1`
    }

    else {

        var instrucaoSql = `SELECT
                        lux AS pior_leitura,
                        setor,
                        nome_fazenda AS fazenda,
                        situacao
                        FROM vw_kpi_discrepancia
                        WHERE fazenda_id = ${idFazenda}`
    }

    return database.executar(instrucaoSql);    
}

module.exports = {

    pegarDados_sensoresInativos,
    pegarDados_piorLeitura
}