// Cabeçalho e rodapé iguais em todas as páginas.
// A navegação é montada conforme a sessão e o perfil do usuário.

var PERFIS_ACESSO = {
    COMUM: 1,
    ADMINISTRADOR: 2,
    FUNCIONARIO: 3,
    DEV_COMUM: 4,
    DEV_ADM: 5
};

function limparTextoAcentos(texto) {
    return String(texto === undefined || texto === null ? "" : texto)
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

function obterPerfilAtualId() {
    var perfil = Number(sessionStorage.FK_PERFIL_ACESSO);
    return Number.isNaN(perfil) ? null : perfil;
}

function obterEmpresaAtualId() {
    var empresa = Number(sessionStorage.FK_EMPRESA);
    return Number.isNaN(empresa) ? null : empresa;
}

function temSessaoAtiva() {
    return sessionStorage.EMAIL_USUARIO != null && sessionStorage.NOME_USUARIO != null;
}

function podeAcessarDashboard() {
    var perfil = obterPerfilAtualId();
    return perfil === PERFIS_ACESSO.ADMINISTRADOR ||
        perfil === PERFIS_ACESSO.FUNCIONARIO ||
        perfil === PERFIS_ACESSO.DEV_COMUM ||
        perfil === PERFIS_ACESSO.DEV_ADM;
}

function podeAcessarAdmin() {
    var perfil = obterPerfilAtualId();
    return perfil === PERFIS_ACESSO.ADMINISTRADOR ||
        perfil === PERFIS_ACESSO.DEV_COMUM ||
        perfil === PERFIS_ACESSO.DEV_ADM;
}

function podeGerirEmpresas() {
    return obterPerfilAtualId() === PERFIS_ACESSO.DEV_ADM;
}

function podeGerirUsuarios() {
    var perfil = obterPerfilAtualId();
    return perfil === PERFIS_ACESSO.ADMINISTRADOR ||
        perfil === PERFIS_ACESSO.DEV_COMUM ||
        perfil === PERFIS_ACESSO.DEV_ADM;
}

function podeGerirUsuariosDaEmpresa(empresaId) {
    var perfil = obterPerfilAtualId();
    if (perfil === PERFIS_ACESSO.DEV_COMUM || perfil === PERFIS_ACESSO.DEV_ADM) {
        return true;
    }

    if (perfil === PERFIS_ACESSO.ADMINISTRADOR) {
        return Number(empresaId) === obterEmpresaAtualId();
    }

    return false;
}

function podeGerirUsuariosDaEmpresaPorPerfil(perfilUsuario, empresaId) {
    var perfil = obterPerfilAtualId();
    var perfilNormalizado = Number(perfilUsuario);

    if (perfil === PERFIS_ACESSO.DEV_ADM) {
        return true;
    }

    if (perfil === PERFIS_ACESSO.DEV_COMUM) {
        return true;
    }

    if (perfil === PERFIS_ACESSO.ADMINISTRADOR) {
        return perfilNormalizado === PERFIS_ACESSO.FUNCIONARIO && Number(empresaId) === obterEmpresaAtualId();
    }

    return false;
}

function podeExcluirUsuario() {
    return obterPerfilAtualId() === PERFIS_ACESSO.DEV_ADM;
}

function podeAdicionarUsuario() {
    return podeGerirUsuarios();
}

function podeAdicionarEmpresa() {
    return obterPerfilAtualId() === PERFIS_ACESSO.DEV_ADM;
}

function podeAdicionarFazenda() {
    return obterPerfilAtualId() === PERFIS_ACESSO.DEV_ADM;
}

function destinoSemAcesso(pagina) {
    if (!temSessaoAtiva()) {
        return "login.html";
    }

    var perfil = obterPerfilAtualId();

    if (pagina === "admin") {
        if (podeAcessarAdmin()) {
            return null;
        }

        if (perfil === PERFIS_ACESSO.FUNCIONARIO) {
            return "dashboard.html";
        }

        return "index.html";
    }

    if (pagina === "dashboard") {
        if (podeAcessarDashboard()) {
            return null;
        }

        return "index.html";
    }

    return null;
}

function bloquearAcessoPagina(pagina) {
    var destino = destinoSemAcesso(pagina);
    if (destino) {
        window.location = destino;
        return false;
    }

    return true;
}

function montarCabecalho() {
    var links = `
        <li><a href="index.html">Home</a></li>
        <li><a href="calculadora.html">Simulador</a></li>
    `;

    if (podeAcessarDashboard()) {
        links += '<li><a href="dashboard.html">Dashboard</a></li>';
    }

    if (podeAcessarAdmin()) {
        links += '<li><a href="telaAdm.html">Administração</a></li>';
    }

    if (temSessaoAtiva()) {
        links += '<li><a href="login.html" onclick="sessionStorage.clear();">Sair</a></li>';
    } else {
        links += '<li><a href="cadastro_usuario.html">Cadastro</a></li>';
        links += '<li><a href="login.html">Login</a></li>';
    }

    cabecalho.innerHTML = `
        <div class="containerCabecalho">
            <a class="logo" href="index.html">
                <img src="assets/img/logo.jpeg" alt="Logo LumiSoja">
                <span class="tituloLogo">LumiSoja</span>
            </a>
            <nav aria-label="Navegação principal">
                <ul class="barraNavegacao">
                    ${links}
                </ul>
            </nav>
        </div>
    `;
}

montarCabecalho();

rodape.innerHTML = `
    <div class="containerEmpresaRodape">
        <a class="logoRodape" href="index.html">
            <img src="assets/img/logo.jpeg" alt="Logo LumiSoja">
            <span class="tituloRodape">LumiSoja © 2026</span>
        </a>
        <div class="informacoesRodape">
            <p>CNPJ: 31.872.495/0001-72</p>
            <p>Av. Paulista, 1267 - Bela Vista<br>São Paulo - 07259-002</p>
        </div>
        <nav aria-label="Navegação do rodapé">
            <h3>Navegação</h3>
            <ul class="itensLista">
                <li><a href="index.html#sobre">Sobre nós</a></li>
                <li><a href="calculadora.html">Simulador</a></li>
                <li><a href="index.html#contato">Contato</a></li>
            </ul>
        </nav>
    </div>
`;
