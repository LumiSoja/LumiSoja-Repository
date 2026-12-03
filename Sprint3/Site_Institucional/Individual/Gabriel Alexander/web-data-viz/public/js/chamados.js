let formularioAberto = false;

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
    ch_matricula.value = '';
    ch_email.value = '';
    ch_telefone.value = '';
    ch_canal.value = '';
    ch_setor.value = '';

    ch_titulo.value = '';
    ch_descricao.value = '';
    ch_erro.value = '';

    ch_sistema.value = '';
    ch_dispositivo.value = '';

    ch_data_inicio.value = '';
    ch_frequencia.value = '';
    ch_mudanca.value = '';
    ch_mudanca_detalhe.value = '';

    ch_bloqueio.value = '';
    ch_abrangencia.value = '';
    ch_prioridade.value = '';
}

function cadastrarChamado() {
    let nome = ch_nome.value;
    let matricula = ch_matricula.value;
    let email = ch_email.value;
    let telefone = ch_telefone.value;
    let canal = ch_canal.value;
    let setor = ch_setor.value;

    let titulo = ch_titulo.value;
    let descricao = ch_descricao.value;
    let mensagemErro = ch_erro.value;

    let sistema = ch_sistema.value;
    let dispositivo = ch_dispositivo.value;

    let dataInicio = ch_data_inicio.value;
    let frequencia = ch_frequencia.value;
    let mudanca = ch_mudanca.value;
    let mudancaDetalhe = ch_mudanca_detalhe.value;

    let bloqueio = ch_bloqueio.value;
    let abrangencia = ch_abrangencia.value;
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
    } else if (setor == '') {
        msg_chamado.innerHTML = 'O campo Setor / Unidade é obrigatório.';
    } else if (titulo == '') {
        msg_chamado.innerHTML = 'Informe um resumo (título) para o problema.';
    } else if (descricao == '') {
        msg_chamado.innerHTML = 'Descreva o que aconteceu no campo O que aconteceu?.';
    } else if (sistema == '') {
        msg_chamado.innerHTML = 'Informe o sistema ou equipamento afetado.';
    } else if (dispositivo == '') {
        msg_chamado.innerHTML = 'Selecione o dispositivo em uso.';
    } else if (dataInicio == '') {
        msg_chamado.innerHTML = 'Informe quando o erro apareceu pela primeira vez.';
    } else if (frequencia == '') {
        msg_chamado.innerHTML = 'Selecione com que frequência o erro ocorre.';
    } else if (mudanca == '') {
        msg_chamado.innerHTML = 'Informe se houve alguma mudança recente antes do erro.';
    } else if (bloqueio == '') {
        msg_chamado.innerHTML = 'Informe se você está totalmente parado.';
    } else if (abrangencia == '') {
        msg_chamado.innerHTML = 'Selecione quantas pessoas são afetadas.';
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
            matricula: matricula,
            email: email,
            telefone: telefone,
            canal: canal,
            setor: setor,
            titulo: titulo,
            descricao: descricao,
            mensagemErro: mensagemErro,
            sistema: sistema,
            dispositivo: dispositivo,
            dataInicio: dataFormatada,
            frequencia: frequencia,
            mudanca: mudanca,
            mudancaDetalhe: mudancaDetalhe,
            bloqueio: bloqueio,
            abrangencia: abrangencia,
            prioridade: prioridade
        };

        console.log('Dados prontos para envio:', novoChamado);

        msg_chamado.className = 'mensagemChamado sucesso';
        msg_chamado.innerHTML = 'Chamado registrado com sucesso! Protocolo: ' + protocolo;

        limparCampos();
    }
}
