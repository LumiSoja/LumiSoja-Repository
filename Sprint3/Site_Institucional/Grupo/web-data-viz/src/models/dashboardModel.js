var database = require("../database/config");

function sqlNumero(valor) {
    var numero = Number(valor)
    return Number.isNaN(numero) ? null : numero
}

function montarFiltroEmpresaEFazenda(idFazenda, fkEmpresa) {
    
    var empresa = sqlNumero(fkEmpresa)
    var filtros = [`empresa_id = ${empresa}`]

        if (idFazenda !== "todas") {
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
    var instrucaoSql = `SELECT
                        lux AS pior_leitura,
                        setor,
                        nome_fazenda AS fazenda,
                        situacao
                        FROM vw_kpi_discrepancia
                        ${montarFiltroEmpresaEFazenda(idFazenda, fkEmpresa)}
                        ORDER BY lux ASC
                        LIMIT 1`
 
     return database.executar(instrucaoSql);    
}

module.exports = {

    pegarDados_sensoresInativos,
    pegarDados_piorLeitura,
    pegarDados_produtividadeSetor,
    pegarDados_perdaLucro
}