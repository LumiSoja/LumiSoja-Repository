var database = require("../database/config");

function normalizarFazendaId(idFazenda) {
    if (idFazenda === undefined || idFazenda === null || idFazenda === "" || idFazenda === "todas") {
        return null;
    }

    var numero = Number(idFazenda);
    if (Number.isNaN(numero)) {
        return null;
    }

    return numero;
}

function normalizarSetor(setor) {
    if (!setor || setor === "todos") {
        return null;
    }

    var permitido = ["norte", "sul", "leste", "oeste"];
    var setorNormalizado = String(setor).toLowerCase();

    if (permitido.indexOf(setorNormalizado) === -1) {
        return null;
    }

    return setorNormalizado;
}

function normalizarStatus(status) {
    if (!status) {
        return "todos";
    }

    var statusNormalizado = String(status).toLowerCase();
    var permitido = ["todos", "ativo", "desativado"];

    if (permitido.indexOf(statusNormalizado) === -1) {
        return "todos";
    }

    return statusNormalizado;
}

function normalizarJanelaMinutos(janela) {
    var numero = Number(janela);

    if (Number.isNaN(numero) || numero <= 0) {
        return 60;
    }

    if (numero > 1440) {
        return 1440;
    }

    return Math.floor(numero);
}

function filtroDashboard(alias, fazendaId, setor) {
    var filtros = [];

    if (fazendaId !== null) {
        filtros.push(`${alias}.fazenda_id = ${fazendaId}`);
    }

    if (setor !== null) {
        filtros.push(`${alias}.setor = '${setor}'`);
    }

    if (filtros.length === 0) {
        return "";
    }

    return ` WHERE ${filtros.join(" AND ")}`;
}

function filtroFinanceiro(alias, fazendaId) {
    if (fazendaId === null) {
        return "";
    }

    return ` WHERE ${alias}.fazenda_id = ${fazendaId}`;
}

function listarFazendas(idFazenda, setor) {
    var fazendaId = normalizarFazendaId(idFazenda);
    var setorNormalizado = normalizarSetor(setor);

    var instrucaoSql = "";

    if (setorNormalizado === null) {
        instrucaoSql = `
            SELECT
                f.fazenda_id,
                f.nome_fazenda,
                f.total_sensores,
                f.setores_monitorados,
                f.sensores_desativados,
                f.sensores_com_leitura,
                f.situacao_geral
            FROM vw_dashboard_fazendas f
            ${fazendaId !== null ? `WHERE f.fazenda_id = ${fazendaId}` : ""}
            ORDER BY f.nome_fazenda;
        `;
    } else {
        instrucaoSql = `
            SELECT
                f.id AS fazenda_id,
                f.nome_fazenda,
                COALESCE(s.total_sensores, 0) AS total_sensores,
                CASE WHEN s.setor IS NULL THEN 0 ELSE 1 END AS setores_monitorados,
                COALESCE(s.sensores_desativados, 0) AS sensores_desativados,
                COALESCE(s.sensores_com_leitura, 0) AS sensores_com_leitura,
                COALESCE(s.situacao_setor, 'sem_dados') AS situacao_geral
            FROM fazenda f
            LEFT JOIN vw_dashboard_setores s
                ON s.fazenda_id = f.id
                AND s.setor = '${setorNormalizado}'
            ${fazendaId !== null ? `WHERE f.id = ${fazendaId}` : ""}
            ORDER BY f.nome_fazenda;
        `;
    }

    return database.executar(instrucaoSql);
}

function buscarResumo(idFazenda, setor) {
    var fazendaId = normalizarFazendaId(idFazenda);
    var setorNormalizado = normalizarSetor(setor);

    var instrucaoInativos = `
        SELECT
            COALESCE(SUM(k.setores_inativos), 0) AS setores_inativos,
            COALESCE(SUM(k.sensores_ativos), 0) AS sensores_ativos,
            COALESCE(SUM(k.sensores_desativados), 0) AS sensores_desativados,
            COALESCE(SUM(k.sensores_com_leitura), 0) AS sensores_com_leitura
        FROM vw_kpi_inativos k
        ${filtroDashboard("k", fazendaId, setorNormalizado)};
    `;

    var instrucaoPiorLeitura = `
        SELECT
            d.lux,
            d.setor,
            d.nome_fazenda,
            d.situacao,
            d.data_hora
        FROM vw_kpi_discrepancia d
        ${filtroDashboard("d", fazendaId, setorNormalizado)}
        ORDER BY d.lux ASC
        LIMIT 1;
    `;

    var instrucaoFinanceiro = `
        SELECT
            COALESCE(SUM(f.receita_bruta_potencial), 0) AS receita_bruta_potencial
        FROM vw_dashboard_financeiro f
        ${filtroFinanceiro("f", fazendaId)};
    `;

    var instrucaoDistribuicao = `
        SELECT
            d.situacao,
            SUM(d.quantidade_sensores) AS total
        FROM vw_dashboard_distribuicao d
        ${filtroDashboard("d", fazendaId, setorNormalizado)}
        GROUP BY d.situacao;
    `;

    return Promise.all([
        database.executar(instrucaoInativos),
        database.executar(instrucaoPiorLeitura),
        database.executar(instrucaoFinanceiro),
        database.executar(instrucaoDistribuicao)
    ]).then(function (resultados) {
        var inativos = resultados[0][0] || {};
        var pior = resultados[1][0] || null;
        var financeiro = resultados[2][0] || {};
        var distribuicao = resultados[3] || [];

        var totalIdeal = 0;
        var totalAtencao = 0;
        var totalPerigo = 0;

        distribuicao.forEach(function (item) {
            if (item.situacao === "ideal") {
                totalIdeal += Number(item.total) || 0;
            } else if (item.situacao === "atencao") {
                totalAtencao += Number(item.total) || 0;
            } else if (item.situacao === "perigo") {
                totalPerigo += Number(item.total) || 0;
            }
        });

        var situacaoGeral = "sem_dados";
        if (totalPerigo > 0) {
            situacaoGeral = "perigo";
        } else if (totalAtencao > 0) {
            situacaoGeral = "atencao";
        } else if (totalIdeal > 0) {
            situacaoGeral = "ideal";
        }

        if (pior && pior.situacao) {
            situacaoGeral = pior.situacao;
        }

        var receitaBruta = Number(financeiro.receita_bruta_potencial) || 0;
        var fatorPerda = 0;

        if (situacaoGeral === "perigo") {
            fatorPerda = 0.2;
        } else if (situacaoGeral === "atencao") {
            fatorPerda = 0.1;
        } else if (situacaoGeral === "ideal") {
            fatorPerda = 0.03;
        }

        return {
            setoresInativos: Number(inativos.setores_inativos) || 0,
            sensoresAtivos: Number(inativos.sensores_ativos) || 0,
            sensoresDesativados: Number(inativos.sensores_desativados) || 0,
            sensoresComLeitura: Number(inativos.sensores_com_leitura) || 0,
            piorLeituraLux: pior ? Number(pior.lux) : null,
            piorLeituraSetor: pior ? pior.setor : null,
            piorLeituraFazenda: pior ? pior.nome_fazenda : null,
            situacaoGeral: situacaoGeral,
            ultimaCaptura: pior ? pior.data_hora : null,
            receitaBrutaPotencial: receitaBruta,
            perdaLucroEstimada: Number((receitaBruta * fatorPerda).toFixed(2))
        };
    });
}

function listarSetores(idFazenda, setor) {
    var fazendaId = normalizarFazendaId(idFazenda);
    var setorNormalizado = normalizarSetor(setor);

    var instrucaoSql = `
        SELECT
            s.setor,
            ROUND(AVG(s.media_lux), 2) AS media_lux,
            SUM(s.sensores_com_leitura) AS sensores_com_leitura,
            MAX(s.maior_gravidade) AS maior_gravidade
        FROM vw_dashboard_setores s
        ${filtroDashboard("s", fazendaId, setorNormalizado)}
        GROUP BY s.setor
        ORDER BY FIELD(s.setor, 'norte', 'sul', 'leste', 'oeste');
    `;

    return database.executar(instrucaoSql);
}

function listarDistribuicao(idFazenda, setor) {
    var fazendaId = normalizarFazendaId(idFazenda);
    var setorNormalizado = normalizarSetor(setor);

    var instrucaoSql = `
        SELECT
            d.situacao,
            SUM(d.quantidade_sensores) AS total
        FROM vw_dashboard_distribuicao d
        ${filtroDashboard("d", fazendaId, setorNormalizado)}
        GROUP BY d.situacao;
    `;

    return database.executar(instrucaoSql);
}

function listarSensores(idFazenda, setor, status) {
    var fazendaId = normalizarFazendaId(idFazenda);
    var setorNormalizado = normalizarSetor(setor);
    var statusNormalizado = normalizarStatus(status);
    var filtros = [];

    if (fazendaId !== null) {
        filtros.push(`s.fazenda_id = ${fazendaId}`);
    }

    if (setorNormalizado !== null) {
        filtros.push(`s.setor = '${setorNormalizado}'`);
    }

    if (statusNormalizado === "ativo") {
        filtros.push("s.ativo = 1");
    } else if (statusNormalizado === "desativado") {
        filtros.push("s.ativo = 0");
    }

    var where = filtros.length ? `WHERE ${filtros.join(" AND ")}` : "";

    var instrucaoSql = `
        SELECT
            s.sensor_id,
            s.identificacao,
            s.fazenda_id,
            s.nome_fazenda,
            s.setor,
            s.coordenada,
            s.ativo,
            s.lux,
            s.data_hora,
            s.situacao
        FROM vw_dashboard_sensores s
        ${where}
        ORDER BY s.nome_fazenda, FIELD(s.setor, 'norte', 'sul', 'leste', 'oeste'), s.identificacao;
    `;

    return database.executar(instrucaoSql);
}

function buscarHistorico(idFazenda, setor, janela) {
    var fazendaId = normalizarFazendaId(idFazenda);
    var setorNormalizado = normalizarSetor(setor);
    var janelaMinutos = normalizarJanelaMinutos(janela);
    var filtros = [
        "s.ativo = 1",
        `ls.data_hora >= DATE_SUB(NOW(), INTERVAL ${janelaMinutos} MINUTE)`
    ];

    if (fazendaId !== null) {
        filtros.push(`f.id = ${fazendaId}`);
    }

    if (setorNormalizado !== null) {
        filtros.push(`s.setor = '${setorNormalizado}'`);
    }

    var instrucaoSql = `
        SELECT
            DATE_FORMAT(ls.data_hora, '%Y-%m-%d %H:%i:%s') AS data_hora,
            ROUND(AVG(ls.lux), 2) AS media_lux
        FROM leitura_sensor ls
        INNER JOIN sensor s
            ON s.id = ls.fk_sensor
        INNER JOIN fazenda f
            ON f.id = s.fk_fazenda
        WHERE ${filtros.join(" AND ")}
        GROUP BY DATE_FORMAT(ls.data_hora, '%Y-%m-%d %H:%i:%s')
        ORDER BY data_hora ASC;
    `;

    return database.executar(instrucaoSql);
}

function pegarDados_sensoresInativos(idFazenda) {
    return buscarResumo(idFazenda, "todos").then(function (resumo) {
        return [{
            setores_inativos: resumo.setoresInativos
        }];
    });
}

function pegarDados_piorLeitura(idFazenda) {
    return buscarResumo(idFazenda, "todos").then(function (resumo) {
        if (resumo.piorLeituraLux === null) {
            return [];
        }

        return [{
            pior_leitura: resumo.piorLeituraLux,
            setor: resumo.piorLeituraSetor,
            fazenda: resumo.piorLeituraFazenda,
            situacao: resumo.situacaoGeral,
            data_hora: resumo.ultimaCaptura
        }];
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
