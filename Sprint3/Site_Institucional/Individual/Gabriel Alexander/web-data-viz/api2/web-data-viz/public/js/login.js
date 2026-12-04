let senhaTentativas = 3;

function destinoPosLogin(perfilId) {
    if (perfilId === PERFIS_ACESSO.COMUM) {
        return "index.html";
    }

    if (perfilId === PERFIS_ACESSO.FUNCIONARIO) {
        return "dashboard.html";
    }

    if (perfilId === PERFIS_ACESSO.ADMINISTRADOR ||
        perfilId === PERFIS_ACESSO.DEV_COMUM ||
        perfilId === PERFIS_ACESSO.DEV_ADM) {
        return "telaAdm.html";
    }

    return "index.html";
}

function EmailToLowerCase() {
    ipt_email.value = ipt_email.value.toLowerCase();
}

function ValidarEmail() {
    let email = ipt_email.value.trim();
    let senha = ipt_senha.value;

    if (senhaTentativas <= 0) {
        msg_login.innerHTML = 'Muitas tentativas incorretas, contate um administrador.';
        msg_login.style.color = '#ffde4e';
        return;
    }

    if (email == '') {
        msg_login.innerHTML = 'O campo E-mail é obrigatório.';
        msg_login.style.color = '#ffde4e';
        return;
    }

    if (!email.includes('@') || !email.includes('.') || email.indexOf('@') == email.indexOf('.') - 1) {
        msg_login.innerHTML = 'Insira um e-mail válido!';
        msg_login.style.color = '#ffde4e';
        return;
    }

    if (senha == '') {
        msg_login.innerHTML = 'O campo Senha é obrigatório.';
        msg_login.style.color = '#ffde4e';
        return;
    }

    msg_login.innerHTML = 'Realizando login...';
    msg_login.style.color = 'white';

    fetch("/usuarios/autenticar", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            emailServer: email,
            senhaServer: senha
        }),
    })
        .then(function (resposta) {
            if (resposta.ok) {
                resposta.json().then(function (json) {
                    sessionStorage.ID_USUARIO = json.id;
                    sessionStorage.NOME_USUARIO = json.nome;
                    sessionStorage.CPF_USUARIO = json.cpf;
                    sessionStorage.EMAIL_USUARIO = json.email;
                    sessionStorage.TELEFONE_USUARIO = json.telefone;
                    sessionStorage.FK_EMPRESA = json.fk_empresa;
                    sessionStorage.FK_PERFIL_ACESSO = json.fk_perfil_acesso;

                    msg_login.innerHTML = 'Login realizado com sucesso! Redirecionando...';
                    msg_login.style.color = 'white';

                    setTimeout(function () {
                        window.location = destinoPosLogin(Number(json.fk_perfil_acesso));
                    }, 1500);
                });
            } else {
                senhaTentativas--;
                resposta.text().then(function (textoErro) {
                    if (senhaTentativas <= 0) {
                        msg_login.innerHTML = 'Muitas tentativas incorretas, contate um administrador.';
                    } else {
                        msg_login.innerHTML = textoErro || 'E-mail ou senha incorretos.';
                    }
                    msg_login.style.color = '#ffde4e';
                });
            }
        })
        .catch(function (erro) {
            console.log(`#ERRO: ${erro}`);
            msg_login.innerHTML = 'Erro de conexão com o servidor.';
            msg_login.style.color = '#ffde4e';
        });
}
