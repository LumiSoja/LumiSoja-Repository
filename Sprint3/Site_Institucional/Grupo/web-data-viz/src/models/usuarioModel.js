var database = require("../database/config")

function autenticar(email, senha) {
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function entrar(): ", email, senha)
    var instrucaoSql = `
        SELECT 
            u.id, 
            u.nome, 
            u.cpf,
            u.fk_empresa AS empresaId, 
            u.fk_perfil_acesso AS perfilId,
            c.email, 
            c.telefone
        FROM usuario u
        INNER JOIN contato c ON c.fk_usuario = u.id
        WHERE c.email = '${email}' AND u.senha = '${senha}';
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// Coloque os mesmos parâmetros aqui. Vá para a var instrucaoSql
function cadastrar(nome, senha, cpf, fk_empresa, email, telefone, fk_perfil_acesso = 3) {
    console.log("ACESSEI O USUARIO MODEL \n function cadastrar():", nome, email, senha, fk_empresa);
    
    // 1º Passo: Insere o usuário (fk_perfil_acesso é NOT NULL; padrão 3 = Funcionário)
    var instrucaoSqlUsuario = `
        INSERT INTO usuario (nome, senha, cpf, fk_perfil_acesso, fk_empresa) 
        VALUES ('${nome}', '${senha}', '${cpf}', ${fk_perfil_acesso}, ${fk_empresa ? fk_empresa : 'NULL'});
    `;

    console.log("Executando a instrução SQL (Usuario): \n" + instrucaoSqlUsuario);
    
    // 2º Passo: Pega o ID gerado (resultado.insertId) e insere na tabela contato
    return database.executar(instrucaoSqlUsuario).then(function (resultado) {
        var idUsuarioCriado = resultado.insertId;

        var instrucaoSqlContato = `
            INSERT INTO contato (telefone, email, fk_usuario, fk_empresa) 
            VALUES ('${telefone}', '${email}', ${idUsuarioCriado}, NULL);
        `;

        console.log("Executando a instrução SQL (Contato): \n" + instrucaoSqlContato);
        return database.executar(instrucaoSqlContato);
    });
}

module.exports = {
    autenticar,
    cadastrar
};