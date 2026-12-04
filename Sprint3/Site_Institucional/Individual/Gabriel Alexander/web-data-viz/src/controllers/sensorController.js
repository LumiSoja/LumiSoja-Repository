var sensorModel = require("../models/sensorModel");

function cadastrarLeitura(req, res) {
    var sensorId = req.body.sensorId;
    var identificacao = req.body.identificacao;
    var lux = req.body.lux;
    var dataHora = req.body.dataHora;

    var luxNumero = Number(lux);

    if (sensorId === undefined && (identificacao === undefined || String(identificacao).trim() === "")) {
        res.status(400).json({ mensagem: "Informe sensorId ou identificacao." });
        return;
    }

    if (lux === undefined || Number.isNaN(luxNumero)) {
        res.status(400).json({ mensagem: "Informe um valor de lux válido." });
        return;
    }

    var resolverSensor = null;

    if (sensorId !== undefined && sensorId !== null && String(sensorId).trim() !== "") {
        resolverSensor = sensorModel.buscarSensorPorId(sensorId);
    } else {
        resolverSensor = sensorModel.buscarSensorPorIdentificacao(identificacao);
    }

    resolverSensor.then(function (sensores) {
        if (!sensores || sensores.length === 0) {
            res.status(404).json({ mensagem: "Sensor não encontrado." });
            return null;
        }

        var sensor = sensores[0];

        return sensorModel.inserirLeitura(luxNumero, sensor.id, dataHora)
            .then(function (resultado) {
                res.status(201).json({
                    mensagem: "Leitura cadastrada com sucesso.",
                    leituraId: resultado.insertId,
                    sensorId: sensor.id,
                    identificacao: sensor.identificacao,
                    lux: luxNumero
                });
            });
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao cadastrar a leitura do sensor:", erro.sqlMessage || erro.message);
        res.status(500).json({ mensagem: "Erro ao cadastrar leitura do sensor." });
    });
}

module.exports = {
    cadastrarLeitura
};
