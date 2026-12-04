
let setores = ['norte', 'sul', 'leste', 'oeste'];
let fatores = [0.04, 0.28, 0.70, 1.08, 1.20, 1.08, 1];

let fazendas = []
let sensores = []

let graficoSetores = null;
let graficoSituacoes = null;
let produtividadePorSetorPendente = null;
let distribuicaoGraficoPendente = null;

if (!bloquearAcessoPagina("dashboard")) {
    // A navegação já foi redirecionada pelo helper de sessão.
}

function textoSituacao(situacao) {
    var s = String(situacao || '').toLowerCase()

    if (s == 'perigo') return 'Perigo'
    if (s == 'atencao' || s == 'atenção') return 'Atenção'
    if (s == 'ideal') return 'Ideal'
    if (s == 'desativado') return 'Desativado'
    if (s == 'sem_dados' || s == 'sem dados') return 'Sem dados'
    return 'Sem dados'
}

async function carregarFazendasDoBanco() {

    var dados = await fetchJsonComSessao("dashboard/fazendas", { method: "GET" })
    fazendas = Array.isArray(dados) ? dados : []
}

async function carregarSensoresDoBanco(idFazenda) {

    var dados = await fetchJsonComSessao(`dashboard/sensores/${idFazenda || "todas"}`, { method: "GET" });
    sensores = (Array.isArray(dados) ? dados : []).map(function (sensor) {
        return {
            identificacao: sensor.identificacao,
            fazenda: sensor.fazenda,
            nomeFazenda: sensor.nomeFazenda,
            setor: sensor.setor,
            lux: sensor.lux == null ? null : Number(sensor.lux),
            situacao: sensor.situacao,
            coordenada: sensor.coordenada,
            ativo: Number(sensor.ativo) == 1
        };
    });
}

function fetchComSessao(url, options) {
    var perfil = Number(sessionStorage.FK_PERFIL_ACESSO);
    var empresa = Number(sessionStorage.FK_EMPRESA);

    if (Number.isNaN(perfil) || Number.isNaN(empresa) || empresa <= 0) {
        return Promise.reject(new Error("Sessão inválida para a dashboard. Faça login novamente."));
    }

    var configuracao = Object.assign({
        headers: {
            "Content-Type": "application/json",
            "X-PERFIL-ACESSO": String(perfil),
            "X-FK-EMPRESA": String(empresa)
        }
    }, options || {});

    configuracao.headers = Object.assign({
        "Content-Type": "application/json",
        "X-PERFIL-ACESSO": String(perfil),
        "X-FK-EMPRESA": String(empresa)
    }, configuracao.headers || {});

    return fetch(url, configuracao);
}

async function fetchJsonComSessao(url, options) {
    var resposta = await fetchComSessao(url, options);

    if (resposta.status == 204) {
        return null;
    }

    var texto = await resposta.text();
    var dados = null;

    if (texto) {
        try {
            dados = JSON.parse(texto);
        } catch (erro) {
            dados = { mensagem: texto };
        }
    }

    if (!resposta.ok) {
        var mensagemErro = (dados && dados.mensagem) ? dados.mensagem : "Falha ao consultar a dashboard.";
        throw new Error(mensagemErro);
    }

    return dados;
}

function obterSetoresMonitorados(idFazenda) {
    function numeroSeguro(valor) {
        var n = Number(valor)
        return Number.isFinite(n) ? n : 0;
    }

    if (!Array.isArray(fazendas) || fazendas.length == 0) return 0;

    if (idFazenda == "todas") {
        return fazendas.reduce(function (total, fazenda) {
            return total + numeroSeguro(fazenda.setoresMonitorados);
        }, 0)
    }

    var fazendaSelecionada = fazendas.find(function (fazenda) {
        return String(fazenda.id) == String(idFazenda);
    })

    return fazendaSelecionada ? numeroSeguro(fazendaSelecionada.setoresMonitorados) : 0;
}

function pegarDados_produtividadeSetor(idFazenda) {
    
    fetchJsonComSessao(`dashboard/produtividadeSetor/${idFazenda}`, {
        method: "GET",
    })
    .then(function (dados){
        dados = Array.isArray(dados) ? dados : []

        let valoresSetores = [0,0,0,0]
        let coresProdutividade = [
            corSituacao('Sem dados'),
            corSituacao('Sem dados'),
            corSituacao('Sem dados'),
            corSituacao('Sem dados')
        ]

        for(let i = 0; i < dados.length; i++) {

            let nomeSetor = dados[i].setor.toLowerCase()
            let posicao = setores.indexOf(nomeSetor)

            if (posicao != -1) {

                let sacas = Number(dados[i].sacas)
                valoresSetores[posicao] = sacas
                coresProdutividade[posicao] = corProdutividade(sacas)
            }
        }

        produtividadePorSetorPendente = {
            valores: valoresSetores,
            cores: coresProdutividade
        };

        if (!graficoSetores) {
            return;
        }

        graficoSetores.data.datasets[0].label = "Sacas por Hectare";
        graficoSetores.data.datasets[0].data = valoresSetores
        graficoSetores.data.datasets[0].backgroundColor = coresProdutividade
        graficoSetores.update()
    })
    .catch(function(erro) {
        console.error(erro)
    })
}

function pegarDados_distribuicaoGrafico(idFazenda) {
    
    fetchJsonComSessao(`dashboard/distribuicao/${idFazenda}`, {
        method: "GET",
    })
    .then(function (dados){
        distribuicaoGraficoPendente = normalizarDistribuicaoGrafico(dados);

        if (!graficoSituacoes) return;

        graficoSituacoes.data.datasets[0].data = [
            distribuicaoGraficoPendente.ideal,
            distribuicaoGraficoPendente.atencao,
            distribuicaoGraficoPendente.perigo,
            distribuicaoGraficoPendente.sem_dados,
            distribuicaoGraficoPendente.desativado
        ]
        graficoSituacoes.update()
    })
    .catch(function(erro) {
        console.error(erro)
    })
}

function situacaoLux(lux) {
    if (lux == null) return 'Sem dados';
    if (lux <= 15000 || lux >= 80000) return 'Perigo';
    if (lux <= 21500 || lux >= 73500) return 'Atenção';
    return 'Ideal';
}

function corProdutividade(sacas) {
    if (sacas == null) return '#7b8581'   
    if (sacas < 40) return '#E52427'   
    if (sacas <= 50) return '#FF9F0A'
    return '#16A34A'                    
}

function corSituacao(situacao) {
    if (situacao == 'Perigo') return '#E52427';
    if (situacao == 'Atenção') return '#FF9F0A';
    if (situacao == 'Ideal') return '#16A34A';
    if (situacao == 'Desativado') return '#4b5563';
    return '#7b8581';
}

function aplicarStatusKpi(elemento, situacao) {
    if (!elemento) return;

    var texto = textoSituacao(situacao);
    var status = "sem_dados";

    if (texto == "Perigo") status = "perigo";
    else if (texto == "Atenção") status = "atencao";
    else if (texto == "Ideal") status = "ideal";
    else if (texto == "Desativado") status = "desativado";

    elemento.setAttribute("data-status", status);
}

function normalizarDistribuicaoGrafico(dados) {
    var mapa = {
        ideal: 0,
        atencao: 0,
        perigo: 0,
        sem_dados: 0,
        desativado: 0
    };

    if (Array.isArray(dados)) {
        for (var i = 0; i < dados.length; i++) {
            var situacao = String(dados[i].situacao || "").toLowerCase();
            if (Object.prototype.hasOwnProperty.call(mapa, situacao)) {
                mapa[situacao] = Number(dados[i].total) || 0;
            }
        }
    }

    var total = mapa.ideal + mapa.atencao + mapa.perigo + mapa.sem_dados + mapa.desativado;
    if (total == 0) {
        mapa.sem_dados = 1;
    }

    return mapa;
}

function prioridadeSituacao(situacao) {
    if (situacao == 'Perigo') return 1
    if (situacao == 'Atenção') return 2
    if (situacao == 'Ideal') return 3
    if (situacao == 'Desativado') return 4
    return 5
}

function numero(valor) {
    return Math.round(valor).toLocaleString('pt-BR');
}

function formatarDataHoraLeitura(dataHora) {
    if (!dataHora) return "";

    var data = new Date(dataHora);

    if (Number.isNaN(data.getTime()) && typeof dataHora === "string") {
        data = new Date(dataHora.replace(" ", "T"));
    }

    if (Number.isNaN(data.getTime())) return "";

    return data.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}

async function iniciarFazendas() {
    var fazendaSelect = document.getElementById("fazenda_select")
    var tituloSelecao = document.getElementById("titulo_selecao")
    var situacaoSelecao = document.getElementById("situacao_selecao")
    var fazendasBody = document.getElementById("fazendas_body")

    if (!fazendaSelect) return

    fazendaSelect.innerHTML = '<option value="todas">Todas as fazendas</option>'

    try {
        await carregarFazendasDoBanco()
        await carregarSensoresDoBanco("todas")

        var listaFazendas = Array.isArray(fazendas) ? fazendas : []
        for (var i = 0; i < listaFazendas.length; i++) {
            fazendaSelect.innerHTML += `<option value="${listaFazendas[i].id}">${listaFazendas[i].nome}</option>`
        }

        atualizarDashboard()
    } catch (erro) {
        console.error(erro)
        if (String(erro && erro.message || "").includes("Sessão inválida")) {
            sessionStorage.clear();
            window.location = "login.html";
            return;
        }
        if (tituloSelecao) tituloSelecao.innerHTML = "Dashboard"
        if (situacaoSelecao) situacaoSelecao.innerHTML = "Não foi possível carregar as fazendas da empresa."
        if (fazendasBody) fazendasBody.innerHTML = '<tr><td colspan="2">Erro ao carregar fazendas.</td></tr>'
    }
}

function atualizarDashboard() {
    var fazendaSelect = document.getElementById("fazenda_select");
    var setorSelect = document.getElementById("setor_select");
    var tituloSelecao = document.getElementById("titulo_selecao");
    var bolinhaSelecao = document.getElementById("bolinha_selecao");
    var sensoresContagem = document.getElementById("sensores_contagem");
    var fazendasBody = document.getElementById("fazendas_body");
    var situacaoSelecao = document.getElementById("situacao_selecao");
    var resumoDistribuicao = document.getElementById("resumo_distribuicao");
    var semLeituras = document.getElementById("sem_leituras");
    var erroGraficos = document.getElementById("erro_graficos");

    if (!fazendaSelect || !setorSelect || !fazendasBody) return;

    var escolhaFazenda = fazendaSelect.value || "todas";
    var escolhaSetor = setorSelect.value || "todos";
    var listaFazendas = Array.isArray(fazendas) ? fazendas : [];
    var listaSensores = Array.isArray(sensores) ? sensores : [];

    let ativos = [];
    let total = 0, perigo = 0, atencao = 0, ideal = 0, semDados = 0, desativado = 0;
    let medias = [0, 0, 0, 0];
    let contagens = [0, 0, 0, 0];

    for (let i = 0; i < listaSensores.length; i++) {
        let s = listaSensores[i];
        if ((escolhaFazenda == "todas" || String(s.fazenda) == String(escolhaFazenda)) &&
            (escolhaSetor == "todos" || s.setor == escolhaSetor)) {

            if (s.ativo && s.lux != null) {
                ativos.push(s);
                total += s.lux;

                let tipo = situacaoLux(s.lux);
                if (tipo == "Perigo") perigo++;
                else if (tipo == "Atenção") atencao++;
                else ideal++;

                let idx = setores.indexOf((s.setor || "").toLowerCase());
                if (idx !== -1) {
                    medias[idx] += s.lux;
                    contagens[idx]++;
                }
            } else if (!s.ativo) {
                desativado++;
            } else {
                semDados++;
            }
        }
    }

    // título selecionado
    let nome = "Todas as fazendas";
    for (let i = 0; i < listaFazendas.length; i++) {
        if (String(listaFazendas[i].id) == String(escolhaFazenda)) nome = listaFazendas[i].nome;
    }

    if (tituloSelecao) tituloSelecao.innerHTML = nome;
    if (sensoresContagem) sensoresContagem.innerHTML = obterSetoresMonitorados(escolhaFazenda) + " áreas monitoradas";
    if (situacaoSelecao) situacaoSelecao.innerHTML = "Dados carregados conforme as fazendas da sua empresa.";
    if (resumoDistribuicao) resumoDistribuicao.innerHTML = "Áreas com leitura: " + ativos.length;
    if (semLeituras) semLeituras.hidden = ativos.length > 0;

    let risco = "Sem dados";
    if (ativos.length > 0) {
        if (perigo > 0) risco = "Perigo";
        else if (atencao > 0) risco = "Atenção";
        else risco = "Ideal";
    }
    if (bolinhaSelecao) bolinhaSelecao.style.backgroundColor = corSituacao(risco);

    let fazendasComSituacao = []
    for (let i = 0; i < listaFazendas.length; i++) {
        let situacaoFazenda = "Sem dados";

        for (let j = 0; j < listaSensores.length; j++) {
            let sensor = listaSensores[j];
            let daFazenda = String(sensor.fazenda) == String(listaFazendas[i].id);
            let noSetor = escolhaSetor == "todos" || sensor.setor == escolhaSetor;

            if (daFazenda && noSetor) {
                let situacaoSensor = textoSituacao(sensor.situacao || situacaoLux(sensor.lux));

                if (situacaoSensor == "Perigo") {
                    situacaoFazenda = "Perigo";
                } else if (situacaoSensor == "Atenção" && situacaoFazenda != "Perigo") {
                    situacaoFazenda = "Atenção";
                } else if (situacaoSensor == "Ideal" && (situacaoFazenda == "Sem dados" || situacaoFazenda == "Desativado")) {
                    situacaoFazenda = "Ideal";
                } else if (situacaoSensor == "Desativado" && situacaoFazenda == "Sem dados") {
                    situacaoFazenda = "Desativado";
                }
            }
        }

        if (escolhaSetor == "todos" && situacaoFazenda == "Sem dados") {
            situacaoFazenda = textoSituacao(listaFazendas[i].situacao);
        }

        fazendasComSituacao.push({
            id: listaFazendas[i].id,
            nome: listaFazendas[i].nome,
            situacao: situacaoFazenda
        });
    }

    fazendasComSituacao.sort((a, b) => {
        let diferenca = prioridadeSituacao(a.situacao) - prioridadeSituacao(b.situacao);
        if (diferenca != 0) return diferenca;
        return a.nome.localeCompare(b.nome, 'pt-BR');
    });

    let linhasTabela = "";
    for (let i = 0; i < fazendasComSituacao.length; i++) {
    let fazenda = fazendasComSituacao[i]
    let classeLinha = fazenda.situacao == "Perigo" ? "linha-perigo" : "";

    linhasTabela += `<tr class="${classeLinha}">
    <td><button type="button" class="botao-fazenda" onclick="selecionarFazenda(${fazenda.id})">${fazenda.nome}</button></td>
    <td><span class="bolinha" style="background-color:${corSituacao(fazenda.situacao)}"></span> ${fazenda.situacao}</td>
    </tr>`
}

fazendasBody.innerHTML = linhasTabela || '<tr><td colspan="2">Nenhuma fazenda encontrada para esta empresa.</td></tr>';

    fazendasBody.innerHTML = linhasTabela || '<tr><td colspan="2">Nenhuma fazenda encontrada para esta empresa.</td></tr>';

    // chama KPIs backend
    pegarDados_sensoresInativos(escolhaFazenda);
    pegarDados_piorLeitura(escolhaFazenda);
    pegarDados_produtividadeSetor(escolhaFazenda);
    pegarDados_perdaLucro(escolhaFazenda);
    pegarDados_distribuicaoGrafico(escolhaFazenda);

    // gráficos
    if (typeof Chart == "undefined") {
        if (erroGraficos) erroGraficos.hidden = false;
        return;
    }

    var canvasSetores = document.getElementById("myChart2");
    var canvasSituacoes = document.getElementById("myChart3");

    if (!canvasSetores || !canvasSituacoes) {
        if (erroGraficos) erroGraficos.hidden = false;
        return;
    }

    if (graficoSetores) graficoSetores.destroy();
    if (graficoSituacoes) graficoSituacoes.destroy();

    let coresSetores = [];
    for (let i = 0; i < medias.length; i++) {
        medias[i] = contagens[i] > 0 ? Math.round(medias[i] / contagens[i]) : 0;
        coresSetores.push(corSituacao(contagens[i] > 0 ? situacaoLux(medias[i]) : "Sem dados"));
    }

    graficoSetores = new Chart(canvasSetores, {
        type: "bar",
        data: { labels: ["Norte", "Sul", "Leste", "Oeste"], datasets: [{ label: "Lux médio por setor", data: medias, backgroundColor: coresSetores }] },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true} } }
    });

    if (produtividadePorSetorPendente) {
        graficoSetores.data.datasets[0].data = produtividadePorSetorPendente.valores;
        graficoSetores.data.datasets[0].backgroundColor = produtividadePorSetorPendente.cores;
        graficoSetores.update();
    }

    graficoSituacoes = new Chart(canvasSituacoes, {
        type: "doughnut",
        data: { labels: ["Ideal", "Atenção", "Perigo", "Sem dados", "Desativado"], datasets: [{ data: [ideal, atencao, perigo, semDados, desativado], backgroundColor: ["#16A34A", "#FF9F0A", "#E52427", "#7b8581", "#4b5563"] }] },
        options: { responsive: true, maintainAspectRatio: false }
    });

    var totalFatias = ideal + atencao + perigo + semDados + desativado;
    if (totalFatias == 0) {
        graficoSituacoes.data.datasets[0].data = [0, 0, 0, 1, 0];
    }

    if (distribuicaoGraficoPendente) {
        graficoSituacoes.data.datasets[0].data = [
            distribuicaoGraficoPendente.ideal,
            distribuicaoGraficoPendente.atencao,
            distribuicaoGraficoPendente.perigo,
            distribuicaoGraficoPendente.sem_dados,
            distribuicaoGraficoPendente.desativado
        ];
        graficoSituacoes.update();
    }
}

function selecionarFazenda(id) {

    var fazendaSelect = document.getElementById("fazenda_select")
    if (!fazendaSelect) return
    fazendaSelect.value = String(id)
    atualizarDashboard()
}

function pegarDados_sensoresInativos(idFazenda) {
    
    fetchJsonComSessao(`dashboard/sensoresInativos/${idFazenda}`, {
        method: "GET",
    })
    .then(function (dados){
        dados = dados || {}

        let total_inativos = Number(dados.setores_inativos) || 0
        
        aplicarStatusKpi(abrir_sensores, total_inativos == 0 ? "Ideal" : "Perigo");
        
        sensores_desativados.innerHTML = total_inativos
    })
    .catch(function(erro) {
        console.error(erro)
    })
}

function pegarDados_piorLeitura(idFazenda) {
    
    fetchJsonComSessao(`dashboard/piorLeitura/${idFazenda}`, {
        method: "GET",
    })
    .then(function (dados){

        if (!dados || dados.pior_leitura == null) {
            lux_descrepante.innerHTML = 'Sem dados'
            lux_descrepante2.innerHTML = ''
            aplicarStatusKpi(kpi_desc, 'Sem dados')
            return
        }

        let pior_leitura = dados.pior_leitura
        let setor = dados.setor
        let fazenda = dados.fazenda
        let situacao = dados.situacao
        let dataHoraLeitura = formatarDataHoraLeitura(dados.data_hora)

        let corKpi = situacaoLux(pior_leitura)
        aplicarStatusKpi(kpi_desc, corKpi)

        lux_descrepante.innerHTML = `${pior_leitura} lux`
        let escopoLeitura = idFazenda == 'todas' ? `${setor.toUpperCase()} - ${fazenda}` : `${setor.toUpperCase()}`
        lux_descrepante2.innerHTML = dataHoraLeitura ? `${escopoLeitura} • ${dataHoraLeitura}` : escopoLeitura
    })
    .catch(function(erro) {
        console.error(erro)
    })
}

function pegarDados_perdaLucro(idFazenda) {
    
    fetchJsonComSessao(`dashboard/perdaLucro/${idFazenda}`, {
        method: "GET",
    })
    .then(function (dados){
        dados = dados || {}
        
        let perdaLucro = Number(dados.receita) || 0

        perda_lucro_estimada.innerHTML = `R$${numero(perdaLucro)},00`
        aplicarStatusKpi(perda_lucro, perdaLucro > 0 ? "Perigo" : "Ideal")
    })
    .catch(function(erro) {
        console.error(erro)
    })
}

function abrirSensores() {
    sensor_status_filter.value = 'todos';
    atualizarSensores();
    sensores_dialog.showModal();
}

function atualizarSensores() {
    let texto = '';
    let quantidade = 0;
    for (let i = 0; i < sensores.length; i++) {
        let s = sensores[i];
        let ligar = s.ativo == true
        let escolhaFazenda = fazenda_select.value;
        let escolhaSetor = setor_select.value;
        let tipo = sensor_status_filter.value;
        if ((escolhaFazenda == 'todas' || escolhaFazenda == s.fazenda) &&
            (escolhaSetor == 'todos' || escolhaSetor == s.setor) &&
            (tipo == 'todos' || (tipo == 'ativo' && ligar) || (tipo == 'desativado' && !ligar))) {
            quantidade++;
            texto += `<tr><td>${s.identificacao}</td><td>${s.nomeFazenda}</td><td>${s.setor}</td>
                <td>${ligar ? 'Ativo' : 'Desativado'}</td><td>${ligar ? numero(s.lux) + ' lux' : '—'}</td><td>${s.coordenada}</td></tr>`;
        }
    }
    sensores_body.innerHTML = texto;
    escopo_sensores.innerHTML = 'Informações das áreas monitoradas conforme cadastro da sua empresa.'
    contagem_sensores.innerHTML = quantidade + ' áreas encontrada(s)';
    resultado_sensores.innerHTML = quantidade == 0 ? 'Nenhuma área neste filtro.' : '';
}

if (bloquearAcessoPagina("dashboard")) {
    iniciarFazendas();
}
