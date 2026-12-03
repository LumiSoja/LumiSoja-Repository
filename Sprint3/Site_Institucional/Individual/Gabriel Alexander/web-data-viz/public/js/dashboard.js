var INTERVALO_ATUALIZACAO = 5000;
var temporizadorAtualizacao = null;

var graficoSetores = null;
var graficoSituacoes = null;

var dadosSensores = [];

var elementos = {
    fazendaSelect: document.getElementById("fazenda_select"),
    setorSelect: document.getElementById("setor_select"),
    bolinhaSelecao: document.getElementById("bolinha_selecao"),
    tituloSelecao: document.getElementById("titulo_selecao"),
    situacaoSelecao: document.getElementById("situacao_selecao"),
    exposicao: document.getElementById("exposicao"),
    abrirSensores: document.getElementById("abrir_sensores"),
    sensoresDesativados: document.getElementById("sensores_desativados"),
    sensoresContagem: document.getElementById("sensores_contagem"),
    kpiDesc: document.getElementById("kpi_desc"),
    luxDiscrepante: document.getElementById("lux_descrepante"),
    luxDiscrepanteDetalhe: document.getElementById("lux_descrepante_detalhe"),
    semLeituras: document.getElementById("sem_leituras"),
    erroGraficos: document.getElementById("erro_graficos"),
    resumoDistribuicao: document.getElementById("resumo_distribuicao"),
    fazendasBody: document.getElementById("fazendas_body"),
    sensoresDialog: document.getElementById("sensores_dialog"),
    escopoSensores: document.getElementById("escopo_sensores"),
    contagemSensores: document.getElementById("contagem_sensores"),
    sensoresBody: document.getElementById("sensores_body"),
    resultadoSensores: document.getElementById("resultado_sensores"),
    filtroStatusSensor: document.getElementById("sensor_status_filter"),
    totalFazendas: document.getElementById("total_fazendas"),
    alertaQtd: document.getElementById("alerta_qtd"),
    alertaFazendas: document.getElementById("alerta_fazendas")
};

function requisitarJson(url) {
    return fetch(url, {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        }
    }).then(function (resposta) {
        if (!resposta.ok) {
            throw new Error("Falha ao consultar a API da dashboard.");
        }

        return resposta.text();
    }).then(function (texto) {
        if (!texto) {
            return null;
        }

        return JSON.parse(texto);
    });
}

function numero(valor) {
    var numeroConvertido = Number(valor);
    if (Number.isNaN(numeroConvertido)) {
        numeroConvertido = 0;
    }

    return numeroConvertido.toLocaleString("pt-BR");
}

function moeda(valor) {
    var numeroConvertido = Number(valor);
    if (Number.isNaN(numeroConvertido)) {
        numeroConvertido = 0;
    }

    return numeroConvertido.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatarDataHora(valor) {
    if (!valor) {
        return "—";
    }

    var data = new Date(valor);

    if (Number.isNaN(data.getTime())) {
        return String(valor);
    }

    return data.toLocaleString("pt-BR");
}

function situacaoLux(lux) {
    if (lux === null || lux === undefined) {
        return "sem_dados";
    }

    var valor = Number(lux);

    if (valor < 15000 || valor > 80000) {
        return "perigo";
    }

    if (valor <= 21500 || valor >= 73500) {
        return "atencao";
    }

    return "ideal";
}

function corSituacao(situacao) {
    if (situacao === "perigo") return "#E52427";
    if (situacao === "atencao") return "#FF9F0A";
    if (situacao === "ideal") return "#16A34A";
    return "#7b8581";
}

function nomeSituacao(situacao) {
    if (situacao === "perigo") return "Perigo";
    if (situacao === "atencao") return "Atenção";
    if (situacao === "ideal") return "Ideal";
    if (situacao === "inativo") return "Inativo";
    return "Sem dados";
}

function classeStatus(situacao) {
    if (situacao === "perigo") return "status-perigo";
    if (situacao === "atencao") return "status-atencao";
    if (situacao === "ideal") return "status-ideal";
    if (situacao === "inativo") return "status-inativo";
    return "status-sem_dados";
}

function obterNomeFazendaSelecionada() {
    var opcao = elementos.fazendaSelect.options[elementos.fazendaSelect.selectedIndex];
    if (!opcao) {
        return "Todas as fazendas";
    }

    return opcao.textContent;
}

function montarResumoDistribuicao(distribuicao) {
    var ideal = 0;
    var atencao = 0;
    var perigo = 0;

    (distribuicao || []).forEach(function (item) {
        var total = Number(item.total) || 0;

        if (item.situacao === "ideal") {
            ideal += total;
        } else if (item.situacao === "atencao") {
            atencao += total;
        } else if (item.situacao === "perigo") {
            perigo += total;
        }
    });

    return {
        ideal: ideal,
        atencao: atencao,
        perigo: perigo
    };
}

function renderizarKpis(resumo) {
    var situacao = resumo && resumo.situacaoGeral ? resumo.situacaoGeral : "sem_dados";
    var sensoresAtivos = resumo ? (Number(resumo.sensoresAtivos) || 0) : 0;
    var sensoresInativos = resumo ? (Number(resumo.setoresInativos) || 0) : 0;

    elementos.tituloSelecao.textContent = obterNomeFazendaSelecionada();
    elementos.bolinhaSelecao.style.backgroundColor = corSituacao(situacao);
    elementos.kpiDesc.style.backgroundColor = corSituacao(situacao);

    elementos.sensoresDesativados.textContent = numero(sensoresInativos);
    elementos.sensoresContagem.textContent = numero(sensoresAtivos) + " sensores ativos";
    elementos.abrirSensores.style.backgroundColor = sensoresInativos === 0 ? "#16A34A" : "#E52427";

    if (resumo && resumo.piorLeituraLux !== null && resumo.piorLeituraLux !== undefined) {
        elementos.luxDiscrepante.textContent = numero(resumo.piorLeituraLux) + " lux";
        elementos.luxDiscrepanteDetalhe.textContent = "(" + (resumo.piorLeituraSetor || "—") + ") - (" + (resumo.piorLeituraFazenda || "—") + ")";
    } else {
        elementos.luxDiscrepante.textContent = "—";
        elementos.luxDiscrepanteDetalhe.textContent = "(Setor) - (Fazenda)";
    }

    elementos.exposicao.textContent = moeda(resumo ? resumo.perdaLucroEstimada : 0);

    elementos.situacaoSelecao.textContent = "Situação atual: " + nomeSituacao(situacao) + " | Última captura: " + formatarDataHora(resumo ? resumo.ultimaCaptura : null);

    var semLeitura = !resumo || (Number(resumo.sensoresComLeitura) || 0) === 0;
    elementos.semLeituras.hidden = !semLeitura;
}

function renderizarTabelaFazendas(fazendas) {
    var html = "";
    var fazendasCriticas = [];

    (fazendas || []).forEach(function (fazenda) {
        var situacao = fazenda.situacao_geral || "sem_dados";
        if (situacao === "perigo") {
            fazendasCriticas.push(fazenda.nome_fazenda);
        }

        html += `<tr>
            <td><button type="button" class="botao-fazenda" onclick="selecionarFazenda(${fazenda.fazenda_id})">${fazenda.nome_fazenda}</button></td>
            <td><span class="status-pill ${classeStatus(situacao)}">${nomeSituacao(situacao).toUpperCase()}</span></td>
        </tr>`;
    });

    elementos.fazendasBody.innerHTML = html;

    var total = (fazendas || []).length;
    elementos.totalFazendas.textContent = total + " de " + total;

    elementos.alertaQtd.textContent = fazendasCriticas.length + " fazenda(s) em perigo";

    var pills = "";
    fazendasCriticas.slice(0, 3).forEach(function (nomeFazenda) {
        pills += `<span class="alerta-pill">${nomeFazenda}</span>`;
    });

    elementos.alertaFazendas.innerHTML = pills || `<span class="alerta-pill">Sem fazendas críticas</span>`;
}

function renderizarGraficoSetores(dadosSetores) {
    if (typeof Chart === "undefined") {
        elementos.erroGraficos.hidden = false;
        return;
    }

    elementos.erroGraficos.hidden = true;

    var mapa = {
        norte: { media: 0, comLeitura: 0 },
        sul: { media: 0, comLeitura: 0 },
        leste: { media: 0, comLeitura: 0 },
        oeste: { media: 0, comLeitura: 0 }
    };

    (dadosSetores || []).forEach(function (item) {
        if (mapa[item.setor]) {
            mapa[item.setor].media = Number(item.media_lux) || 0;
            mapa[item.setor].comLeitura = Number(item.sensores_com_leitura) || 0;
        }
    });

    var ordem = ["norte", "sul", "leste", "oeste"];
    var labels = ["Norte", "Sul", "Leste", "Oeste"];
    var valores = [];
    var cores = [];

    ordem.forEach(function (setor) {
        var media = mapa[setor].media;
        var comLeitura = mapa[setor].comLeitura;

        valores.push(media);

        if (comLeitura === 0) {
            cores.push(corSituacao("sem_dados"));
        } else {
            cores.push(corSituacao(situacaoLux(media)));
        }
    });

    if (graficoSetores !== null) {
        graficoSetores.destroy();
    }

    graficoSetores = new Chart(myChart2, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: "Lux médio por setor",
                data: valores,
                backgroundColor: cores
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function renderizarGraficoDistribuicao(distribuicao) {
    if (typeof Chart === "undefined") {
        elementos.erroGraficos.hidden = false;
        return;
    }

    var resumo = montarResumoDistribuicao(distribuicao);

    if (graficoSituacoes !== null) {
        graficoSituacoes.destroy();
    }

    graficoSituacoes = new Chart(myChart3, {
        type: "doughnut",
        data: {
            labels: ["Ideal", "Atenção", "Perigo"],
            datasets: [{
                data: [resumo.ideal, resumo.atencao, resumo.perigo],
                backgroundColor: ["#16A34A", "#FF9F0A", "#E52427"]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });

    var total = resumo.ideal + resumo.atencao + resumo.perigo;
    elementos.sensoresDesativados.textContent = numero(resumo.perigo);
    elementos.resumoDistribuicao.textContent = total + " sensor(es) ativo(s) com leitura no recorte";
}

function preencherSelectFazendas(fazendas) {
    var fazendaAtual = elementos.fazendaSelect.value || "todas";

    var opcoes = `<option value="todas">Todas as fazendas</option>`;

    (fazendas || []).forEach(function (fazenda) {
        opcoes += `<option value="${fazenda.fazenda_id}">${fazenda.nome_fazenda}</option>`;
    });

    elementos.fazendaSelect.innerHTML = opcoes;

    var existeOpcaoAtual = false;
    for (var i = 0; i < elementos.fazendaSelect.options.length; i++) {
        if (String(elementos.fazendaSelect.options[i].value) === String(fazendaAtual)) {
            existeOpcaoAtual = true;
            break;
        }
    }

    elementos.fazendaSelect.value = existeOpcaoAtual ? fazendaAtual : "todas";
}

function atualizarSensores() {
    var fazendaId = elementos.fazendaSelect.value || "todas";
    var setor = elementos.setorSelect.value || "todos";
    var status = elementos.filtroStatusSensor.value || "todos";

    return requisitarJson("/dashboard/sensores/" + fazendaId + "?setor=" + setor + "&status=" + status).then(function (resultado) {
        dadosSensores = resultado || [];

        var linhas = "";

        dadosSensores.forEach(function (sensor) {
            var ativo = Number(sensor.ativo) === 1;

            linhas += `<tr>
                <td>${sensor.identificacao}</td>
                <td>${sensor.nome_fazenda || "—"}</td>
                <td>${sensor.setor || "—"}</td>
                <td>${ativo ? "Ativo" : "Desativado"}</td>
                <td>${sensor.lux === null || sensor.lux === undefined ? "—" : numero(sensor.lux) + " lux"}</td>
                <td>${sensor.coordenada || "—"}</td>
            </tr>`;
        });

        elementos.sensoresBody.innerHTML = linhas;
        elementos.escopoSensores.textContent = "Recorte atual: " + obterNomeFazendaSelecionada() + " | Setor: " + (setor === "todos" ? "Todos" : setor);
        elementos.contagemSensores.textContent = dadosSensores.length + " sensor(es) encontrado(s)";
        elementos.resultadoSensores.textContent = dadosSensores.length === 0 ? "Nenhum sensor neste filtro." : "";
    }).catch(function (erro) {
        console.error(erro);
        elementos.resultadoSensores.textContent = "Falha ao carregar os sensores.";
    });
}

function atualizarDashboard() {
    var fazendaId = elementos.fazendaSelect.value || "todas";
    var setor = elementos.setorSelect.value || "todos";

    Promise.all([
        requisitarJson("/dashboard/fazendas?setor=todos"),
        requisitarJson("/dashboard/fazendas?idFazenda=" + fazendaId + "&setor=" + setor),
        requisitarJson("/dashboard/resumo/" + fazendaId + "?setor=" + setor),
        requisitarJson("/dashboard/setores/" + fazendaId + "?setor=" + setor),
        requisitarJson("/dashboard/distribuicao/" + fazendaId + "?setor=" + setor),
        requisitarJson("/dashboard/sensores/" + fazendaId + "?setor=" + setor + "&status=todos")
    ]).then(function (respostas) {
        var fazendasParaSelect = respostas[0] || [];
        var fazendasTabela = respostas[1] || [];
        var resumo = respostas[2] || null;
        var setores = respostas[3] || [];
        var distribuicao = respostas[4] || [];
        dadosSensores = respostas[5] || [];

        preencherSelectFazendas(fazendasParaSelect);
        renderizarKpis(resumo);
        renderizarTabelaFazendas(fazendasTabela);
        renderizarGraficoSetores(setores);
        renderizarGraficoDistribuicao(distribuicao);

        if (elementos.sensoresDialog.open) {
            atualizarSensores();
        }
    }).catch(function (erro) {
        console.error(erro);
        elementos.situacaoSelecao.textContent = "Não foi possível carregar os dados da dashboard.";
    });
}

function selecionarFazenda(idFazenda) {
    elementos.fazendaSelect.value = String(idFazenda);
    atualizarDashboard();
}

function abrirSensores() {
    elementos.filtroStatusSensor.value = "todos";
    atualizarSensores().then(function () {
        elementos.sensoresDialog.showModal();
    });
}

function iniciarAtualizacaoAutomatica() {
    if (temporizadorAtualizacao !== null) {
        clearInterval(temporizadorAtualizacao);
    }

    temporizadorAtualizacao = setInterval(function () {
        atualizarDashboard();
    }, INTERVALO_ATUALIZACAO);
}

window.selecionarFazenda = selecionarFazenda;
window.atualizarDashboard = atualizarDashboard;
window.abrirSensores = abrirSensores;
window.atualizarSensores = atualizarSensores;

atualizarDashboard();
iniciarAtualizacaoAutomatica();
