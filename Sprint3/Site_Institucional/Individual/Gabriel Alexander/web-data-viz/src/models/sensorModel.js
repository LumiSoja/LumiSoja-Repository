var database = require("../database/config");

function sanitizarTexto(valor) {
    if (valor === undefined || valor === null) {
        return "";
    }

    return String(valor).trim();
}

function buscarSensorPorIdentificacao(identificacao) {
    var texto = sanitizarTexto(identificacao).replaceAll("'", "''");

    var instrucaoSql = `
        SELECT id, identificacao, ativo
        FROM sensor
        WHERE identificacao = '${texto}'
        LIMIT 1;
    `;

    return database.executar(instrucaoSql);
}

function buscarSensorPorId(idSensor) {
    var id = Number(idSensor);

    var instrucaoSql = `
        SELECT id, identificacao, ativo
        FROM sensor
        WHERE id = ${id}
        LIMIT 1;
    `;

    return database.executar(instrucaoSql);
}

function inserirLeitura(lux, idSensor, dataHora) {
    var valorLux = Number(lux);
    var sensorId = Number(idSensor);
    var data = sanitizarTexto(dataHora);

    var valorDataHora = "NOW()";
    if (data !== "") {
        valorDataHora = "'" + data.replaceAll("'", "''") + "'";
    }

    var instrucaoSql = `
        INSERT INTO leitura_sensor (lux, data_hora, fk_sensor)
        VALUES (${valorLux}, ${valorDataHora}, ${sensorId});
    `;

    return database.executar(instrucaoSql);
}

module.exports = {
    buscarSensorPorIdentificacao,
    buscarSensorPorId,
    inserirLeitura
};
