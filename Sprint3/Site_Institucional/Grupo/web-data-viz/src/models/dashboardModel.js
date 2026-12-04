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
    var filtros = [`p.empresa_id = ${sqlNumero(fkEmpresa)}`]

    if (idFazenda != "todas") {
        filtros.push(`p.fazenda_id = ${sqlNumero(idFazenda)}`)
    }

    var instrucaoSql = `SELECT
                        base.setor,
                        COALESCE(SUM(p.sacas_por_hectare), 0) AS sacas
                        FROM (
                            SELECT 'norte' AS setor
                            UNION ALL SELECT 'sul'
                            UNION ALL SELECT 'leste'
                            UNION ALL SELECT 'oeste'
                        ) AS base
                        LEFT JOIN vw_produtividade_fazenda_setor p
                            ON p.setor = base.setor
                            AND ${filtros.join(" AND ")}
                        GROUP BY base.setor
                        ORDER BY
                            CASE base.setor
                                WHEN 'norte' THEN 1
                                WHEN 'sul' THEN 2
                                WHEN 'leste' THEN 3
                                WHEN 'oeste' THEN 4
                                ELSE 5
                            END`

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
    var filtroFazenda = idFazenda == "todas" ? "" : ` AND f.id = ${Number(idFazenda)}`

    var instrucaoSql = `
        SELECT
            ls.lux AS pior_leitura,
            s.setor,
            f.nome_fazenda AS fazenda,
            CASE
                WHEN ls.lux < 15000 OR ls.lux > 80000 THEN 'perigo'
                WHEN ls.lux <= 21500 OR ls.lux >= 73500 THEN 'atencao'
                ELSE 'ideal'
            END AS situacao,
            ls.data_hora
        FROM leitura_sensor AS ls
        JOIN sensor AS s
            ON s.id = ls.fk_sensor
        JOIN fazenda AS f
            ON f.id = s.fk_fazenda
        WHERE f.fk_empresa = ${Number(fkEmpresa)}
          ${filtroFazenda}
          AND ls.lux IS NOT NULL
        ORDER BY
          CASE
            WHEN ls.lux < 15000 THEN 15000 - ls.lux
            WHEN ls.lux > 80000 THEN ls.lux - 80000
            WHEN ls.lux <= 21500 THEN 21500 - ls.lux
            WHEN ls.lux >= 73500 THEN ls.lux - 73500
            ELSE 0
          END DESC
          , ls.data_hora ASC
          , ls.id ASC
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

function pegarDados_distribuicaoGrafico(idFazenda, fkEmpresa) {
    var filtros = [`s.empresa_id = ${sqlNumero(fkEmpresa)}`]

    if (idFazenda != "todas") {
        filtros.push(`s.fazenda_id = ${sqlNumero(idFazenda)}`)
    }

    var instrucaoSql = `SELECT
                        base.situacao,
                        COALESCE(SUM(CASE
                            WHEN s.situacao = base.situacao THEN 1
                            ELSE 0
                        END), 0) AS total
                        FROM (
                            SELECT 'ideal' AS situacao
                            UNION ALL SELECT 'atencao'
                            UNION ALL SELECT 'perigo'
                            UNION ALL SELECT 'sem_dados'
                            UNION ALL SELECT 'desativado'
                        ) AS base
                        LEFT JOIN vw_dashboard_sensores s
                            ON ${filtros.join(" AND ")}
                        GROUP BY base.situacao
                        ORDER BY
                            CASE base.situacao
                                WHEN 'ideal' THEN 1
                                WHEN 'atencao' THEN 2
                                WHEN 'perigo' THEN 3
                                WHEN 'sem_dados' THEN 4
                                WHEN 'desativado' THEN 5
                                ELSE 6
                            END`

    return database.executar(instrucaoSql);
}

module.exports = {

    pegarDados_sensoresInativos,
    pegarDados_piorLeitura,
    pegarDados_produtividadeSetor,
    pegarDados_perdaLucro,
    listarFazendasPorEmpresa,
    listarSensoresPorEmpresaEFazenda,
    pegarDados_distribuicaoGrafico
}
