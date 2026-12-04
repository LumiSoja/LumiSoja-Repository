let formularioAberto = false;

function verificarSessaoParaMostrarChamado() {
    var email = sessionStorage.EMAIL_USUARIO;
    var nome = sessionStorage.NOME_USUARIO;

    var chamados = document.getElementById("chamados");

    if (email && email.trim() !== '' && nome && nome.trim() !== '') {
        chamados.style.display = 'block';

    } else {
        chamados.style.display = 'none';

    }
}


function alternarFormulario() {
    if (formularioAberto == false) {
        form_chamado.style.display = 'flex';
        btn_toggle_chamado.innerHTML = 'Fechar Formulário';
        formularioAberto = true;
    } else {
        form_chamado.style.display = 'none';
        btn_toggle_chamado.innerHTML = 'Abrir Formulário de Chamado';
        formularioAberto = false;
    }
}

function limparCampos() {
    ch_nome.value = '';
    ch_email.value = '';
    ch_telefone.value = '';
    ch_canal.value = '';
    ch_empresa.value = '';

    ch_titulo.value = '';
    ch_descricao.value = '';

    ch_data_inicio.value = '';
    ch_frequencia.value = '';

    ch_prioridade.value = '';
}

function cadastrarChamado() {
    let nome = ch_nome.value;
    let email = ch_email.value;
    let telefone = ch_telefone.value;
    let canal = ch_canal.value;
    let empresa = ch_empresa.value;

    let titulo = ch_titulo.value;
    let descricao = ch_descricao.value;

    let dataInicio = ch_data_inicio.value;
    let frequencia = ch_frequencia.value;

    let prioridade = ch_prioridade.value;

    msg_chamado.className = 'mensagemChamado erro';

    if (nome == '') {
        msg_chamado.innerHTML = 'O campo Nome completo é obrigatório.';
    } else if (email == '') {
        msg_chamado.innerHTML = 'O campo E-mail para retorno é obrigatório.';
    } else if (email.includes('@') == false || email.includes('.') == false) {
        msg_chamado.innerHTML = 'Por favor, insira um e-mail válido com @ e ponto.';
    } else if (canal == '') {
        msg_chamado.innerHTML = 'Selecione o canal de retorno preferido.';
    } else if (empresa == '') {
        msg_chamado.innerHTML = 'O campo Empresa é obrigatório.';
    } else if (titulo == '') {
        msg_chamado.innerHTML = 'Informe um resumo (título) para o problema.';
    } else if (descricao == '') {
        msg_chamado.innerHTML = 'Descreva o que aconteceu no campo O que aconteceu?.';
    } else if (dataInicio == '') {
        msg_chamado.innerHTML = 'Informe quando o erro apareceu pela primeira vez.';
    } else if (frequencia == '') {
        msg_chamado.innerHTML = 'Selecione com que frequência o erro ocorre.';
    } else if (prioridade == '') {
        msg_chamado.innerHTML = 'Selecione a prioridade do chamado.';
    } else {
        let numeroAleatorio = Math.floor(Math.random() * 9000) + 1000;
        let protocolo = 'LS-2026-' + numeroAleatorio;
        let dataFormatada = dataInicio.replace('T', ' às ');

        let novoChamado = {
            protocolo: protocolo,
            status: 'Aberto',
            nome: nome,
            email: email,
            telefone: telefone,
            canal: canal,
            empresa: empresa,
            titulo: titulo,
            descricao: descricao,
            dataInicio: dataFormatada,
            frequencia: frequencia,
            prioridade: prioridade
        };

        console.log('Dados prontos para envio:', novoChamado);


        // acredito que esse stringify acaba sendo "ruim" pois depois eu coleto os itens por meio de ".novoChamado.item", então acredito que deva ser necessário remover essa função <------- na verdade isso é irrelevante, mantendo o padrão de pegar dados a partir do objeto no controller tá lindo
        fetch("/criarChamado", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            }, 
            body: JSON.stringify({
                novoChamado
            }),
        }).then(function (res) {

            if (res.ok) {
                msg_chamado.className = 'mensagemChamado sucesso';
                msg_chamado.innerHTML = 'Chamado registrado com sucesso! Protocolo: ' + protocolo;
                
                limparCampos();
                return res.json();
            } else {
                return res.json();
                // throw "Não foi possível registrar o chamado, tente novamente mais tarde.";

            }

        }).catch(function (erro) {
            console.error("Erro ao enviar o chamado: ", erro);

            msg_chamado.className = 'mensagemChamado erro';
            msg_chamado.innerHTML = 'Não foi possível registrar o chamado, tente novamente mais tarde.';
        });

    }
}
