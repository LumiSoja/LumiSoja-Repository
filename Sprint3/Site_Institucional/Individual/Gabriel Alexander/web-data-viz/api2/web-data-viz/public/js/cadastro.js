function cadastrar() {
    let nome = ipt_nome.value.trim();
    // Remove pontos, traços e parênteses para caber no CHAR(11) do MySQL
    let cpf = ipt_cpf.value.replace(/\D/g, "");
    let email = ipt_email.value.trim();
    let senha = ipt_senha.value;
    let confirmacao = ipt_confirmacao.value;
    let telefone = ipt_tel.value.replace(/\D/g, "");
    let fk_empresa = null;

    let tamanho_senha = senha.length;
    let minuscula = senha.toLowerCase();
    let arroba = email.includes('@');
    let pontoCom = email.includes('.com');
    let temNumero = senha.includes('0') || senha.includes('1') || senha.includes('2') || senha.includes('3') || senha.includes('4') || senha.includes('5') || senha.includes('6') || senha.includes('7') || senha.includes('8') || senha.includes('9');
    let temEspecial = senha.includes('!') || senha.includes('@') || senha.includes('#') || senha.includes('$') || senha.includes('%') || senha.includes('&') || senha.includes('*');
    let pontosSenha = 0;
    let nivelSenha = 'fraca';

    if (tamanho_senha >= 8) {
        pontosSenha++;
    }

    if (senha != minuscula) {
        pontosSenha++;
    }

    if (temNumero) {
        pontosSenha++;
    }

    if (temEspecial) {
        pontosSenha++;
    }

    if (pontosSenha >= 4) {
        nivelSenha = 'forte';
    } else if (pontosSenha >= 2) {
        nivelSenha = 'média';
    }

    if (nome == '') {
        div_msg.innerHTML = 'O campo Nome Completo é obrigatório.';
    } else if (cpf == '') {
        div_msg.innerHTML = 'O campo CPF é obrigatório.';
    } else if (cpf.length != 11) {
        div_msg.innerHTML = 'O CPF deve conter exatamente 11 dígitos.';
    } else if (email == '') {
        div_msg.innerHTML = 'O campo E-mail é obrigatório.';
    } else if (senha == '') {
        div_msg.innerHTML = 'O campo Senha é obrigatório.';
    } else if (confirmacao == '') {
        div_msg.innerHTML = 'O campo Confirmar Senha é obrigatório.';
    } else if (senha != confirmacao) {
        div_msg.innerHTML = 'As senhas não conferem.';
    } else if (telefone == '') {
        div_msg.innerHTML = 'O campo Telefone é obrigatório.';
    } else if (telefone.length < 10 || telefone.length > 11) {
        div_msg.innerHTML = 'O telefone deve conter DDD + número (10 ou 11 dígitos).';
    } else if (arroba == false || pontoCom == false) {
        div_msg.innerHTML = `Por favor, insira um e-mail válido com @ e .com.`;
    } else if (tamanho_senha < 8) {
        div_msg.innerHTML = `Senha ${nivelSenha}. A senha deve ter no mínimo 8 caracteres.`;
    } else if (senha == minuscula) {
        div_msg.innerHTML = `Senha ${nivelSenha}. A senha deve ter pelo menos uma letra maiúscula.`;
    } else if (temNumero == false) {
        div_msg.innerHTML = `Senha ${nivelSenha}. A senha deve ter pelo menos um número.`;
    } else if (temEspecial == false) {
        div_msg.innerHTML = `Senha ${nivelSenha}. A senha deve ter pelo menos um caractere especial.`;
    } else {
        // AQUI: Envia os dados validados para o servidor Node.js gravar no banco
        div_msg.innerHTML = 'Realizando cadastro...';

        fetch("/usuarios/cadastrar", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                nomeServer: nome,
                cpfServer: cpf,
                emailServer: email,
                telefoneServer: telefone,
                idEmpresaVincularServer: fk_empresa,
                senhaServer: senha
            }),
        })
        .then(function (resposta) {
            if (resposta.ok) {
                div_msg.innerHTML = 'Cadastro realizado com sucesso! Redirecionando para o login...';
                setTimeout(function () {
                    window.location = "login.html";
                }, 2000);
            } else {
                resposta.text().then(function (textoErro) {
                    div_msg.innerHTML = `Erro ao cadastrar: ${textoErro}`;
                });
            }
        })
        .catch(function (erro) {
            console.log(`#ERRO: ${erro}`);
            div_msg.innerHTML = 'Erro de conexão com o servidor.';
        });
    }
}

function mostrarNivelSenha() {
    let senha = ipt_senha.value;
    let pontosSenha = 0;
    let temNumero = senha.includes('0') || senha.includes('1') || senha.includes('2') || senha.includes('3') || senha.includes('4') || senha.includes('5') || senha.includes('6') || senha.includes('7') || senha.includes('8') || senha.includes('9');
    let temEspecial = senha.includes('!') || senha.includes('@') || senha.includes('#') || senha.includes('$') || senha.includes('%') || senha.includes('&') || senha.includes('*');

    if (senha.length >= 8) {
        pontosSenha++;
    }

    if (senha != senha.toLowerCase()) {
        pontosSenha++;
    }

    if (temNumero) {
        pontosSenha++;
    }

    if (temEspecial) {
        pontosSenha++;
    }

    if (pontosSenha >= 4) {
        div_nivel.innerHTML = '<span style="color: green;"><b>Forte</b></span>';
    } else if (pontosSenha >= 2) {
        div_nivel.innerHTML = '<span style="color: rgb(228, 207, 16)"><b>Média</b></span>';
    } else {
        div_nivel.innerHTML = '<span style="color: red"><b>Fraca</b></span>';
    }
}

function verificarSenhas() {
    if (ipt_confirmacao.value == '') {
        div_confirmacao.innerHTML = '';
    } else if (ipt_senha.value == ipt_confirmacao.value) {
        div_confirmacao.innerHTML = 'As senhas conferem.';
    } else {
        div_confirmacao.innerHTML = 'As senhas não conferem.';
    }
}
