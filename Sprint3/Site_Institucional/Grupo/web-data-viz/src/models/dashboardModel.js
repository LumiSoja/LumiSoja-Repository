var database = require("../database/config");

function sqlNumero(valor) {
    var numero = Number(valor)
    return Number.isNaN(numero) ? null : numero
}

function montarFiltroEmpresaEFazenda(idFazenda, fkEmpresa) {
    
    var empresa = sqlNumero(fkEmpresa)
    var filtros = [`empresa_id = ${empresa}`]

        if (idFazenda != "todas") {
           filtros.push(`fazenda_id = ${sqlNumero(idFazenda)}`)
        }

        return `WHERE ${filtros.join(" AND ")}`
    }

function pegarDados_sensoresInativos(idFazenda, fkEmpresa) {

    var instrucaoSql = `SELECT
                    COALESCE(SUM(setores_inativos), 0) AS setores_inativos
                    FROM vw_kpi_inativos
                    ${montarFiltroEmpresaEFazenda(idFazenda, fkEmpresa)}`

    return database.executar(instrucaoSql);     
}

function pegarDados_produtividadeSetor(idFazenda, fkEmpresa) {
       
    var instrucaoSql = `SELECT
                        setor,
                        SUM(sacas_por_hectare) AS sacas
                        FROM vw_produtividade_fazenda_setor
                        ${montarFiltroEmpresaEFazenda(idFazenda, fkEmpresa)}
                        GROUP BY setor
                        ORDER BY setor`

    return database.executar(instrucaoSql);     
}

function pegarDados_perdaLucro(idFazenda, fkEmpresa) {
    var instrucaoSql = `SELECT
                        COALESCE(SUM(receita_bruta_potencial) * 0.4, 0) AS receita
                        FROM vw_dashboard_financeiro
                        ${montarFiltroEmpresaEFazenda(idFazenda, fkEmpresa)}`
 
     return database.executar(instrucaoSql);     
}

function pegarDados_perdaLucro(idFazenda, fkEmpresa) {
    
    var instrucaoSql = `SELECT
                        COALESCE(SUM(receita_bruta_potencial) * 0.4, 0) AS receita
                        FROM vw_dashboard_financeiro
                        ${montarFiltroEmpresaEFazenda(idFazenda, fkEmpresa)}`
 
    return database.executar(instrucaoSql);     
}

function pegarDados_piorLeitura(idFazenda, fkEmpresa) {
    var filtroFazenda = idFazenda == "todas" ? "" : ` AND fazenda_id = ${Number(idFazenda)}`

    var instrucaoSql = `
        SELECT
            lux AS pior_leitura,
            setor,
            nome_fazenda AS fazenda,
            situacao
        FROM vw_dashboard_sensores
        WHERE empresa_id = ${Number(fkEmpresa)}
          ${filtroFazenda}
          AND ativo = 1
          AND lux IS NOT NULL
          AND (lux < 15000 OR lux > 80000)
        ORDER BY
          CASE
            WHEN lux < 15000 THEN 15000 - lux
            WHEN lux > 80000 THEN lux - 80000
          END DESC
        LIMIT 1;
    `

    return database.executar(instrucaoSql)
}

function listarFazendasPorEmpresa(fkEmpresa) {
    
    var instrucaoSql = `SELECT
                        fazenda_id AS id,
                        nome_fazenda AS nome,
                        situacao_geral AS situacao,
                        setores_monitorados AS setoresMonitorados
                        FROM vw_dashboard_fazendas
                        WHERE empresa_id = ${sqlNumero(fkEmpresa)}
                        ORDER BY nome_fazenda`

    return database.executar(instrucaoSql);
}

function listarSensoresPorEmpresaEFazenda(idFazenda, fkEmpresa) {
    
    var filtros = [`empresa_id = ${sqlNumero(fkEmpresa)}`]

    if (idFazenda !== "todas") {
        filtros.push(`fazenda_id = ${sqlNumero(idFazenda)}`)
    }

    var instrucaoSql = `SELECT
                        sensor_id AS id,
                        identificacao,
                        fazenda_id AS fazenda,
                        nome_fazenda AS nomeFazenda,
                        setor,
                        coordenada,
                        ativo,
                        lux
                        FROM vw_dashboard_sensores
                        WHERE ${filtros.join(" AND ")}
                        ORDER BY nome_fazenda, setor, identificacao`

    return database.executar(instrucaoSql);
}

module.exports = {

    pegarDados_sensoresInativos,
    pegarDados_piorLeitura,
    pegarDados_produtividadeSetor,
    pegarDados_perdaLucro,
    listarFazendasPorEmpresa,
    listarSensoresPorEmpresaEFazenda
}