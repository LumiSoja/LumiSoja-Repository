// Aqui ficará a lógica de envio dos chamados - montados pelo usuário na pág. home
// para serem recebidos pelo Jira via token de API
// require('dotenv').config({ path: '.env.jira' }); // para pegar chaves/valores descritos no arquivo .env utilizado. 
// Necessaário alterar em ap.js o valor de path para funcionar quando em fase de testes



// API do Jira espera modelo padrão para criação de um issue/task.
// Utilitário: converte texto em ADF simples (cada linha vira parágrafo) ---
function textToADF(text) {
    const lines = String(text).split(/\r?\n/);
    const content = lines.map(line => {
        if (line.trim() === '') {
            return { type: 'paragraph', content: [] };
        }
        return { type: 'paragraph', content: [{ type: 'text', text: line }] };
    });
    return { type: 'doc', version: 1, content: content };
}



function criarChamado(req, res) {

    let protocolo = req.body.novoChamado.protocolo;
    let status = req.body.novoChamado.status || 'Aberto';
    let nome = req.body.novoChamado.nome;
    let email = req.body.novoChamado.email;
    let telefone = req.body.novoChamado.telefone || '-';
    let canal = req.body.novoChamado.canal;
    let empresa = req.body.novoChamado.empresa;
    let titulo = req.body.novoChamado.titulo;
    let descricao = req.body.novoChamado.descricao;
    let dataInicio = req.body.novoChamado.dataInicio;
    let frequencia = req.body.novoChamado.frequencia;
    let prioridade = req.body.novoChamado.prioridade;


    if (protocolo == '' || protocolo === undefined) {
        res.status(400).send("protocolo deve ser incluso para envio de problema à central de serviços.");

    } else if (status == '' || status === undefined) {
        res.status(400).send("status deve ser incluso para envio de problema à central de serviços.");

    } else if (nome == '' || nome === undefined) {
        res.status(400).send("nome deve ser incluso para envio de problema à central de serviços.");

    } else if (email == '' || email === undefined) {
        res.status(400).send("email deve ser incluso para envio de problema à central de serviços.");

    } // else if (telefone == '' || telefone === undefined) {         >>>>>>TELEFONE É OPCIONAL<<<<<<<
    //     res.status(400).send("telefone deve ser incluso para envio de problema à central de serviços.");
    // }
    else if (canal == '' || canal === undefined) {
        res.status(400).send("canal deve ser incluso para envio de problema à central de serviços.");

    } else if (empresa == '' || empresa === undefined) {
        res.status(400).send("empresa deve ser incluso para envio de problema à central de serviços.");

    } else if (titulo == '' || titulo === undefined) {
        res.status(400).send("titulo deve ser incluso para envio de problema à central de serviços.");

    } else if (descricao == '' || descricao === undefined) {
        res.status(400).send("descricao deve ser incluso para envio de problema à central de serviços.");

    } else if (dataInicio == '' || dataInicio === undefined) {
        res.status(400).send("dataInicio deve ser incluso para envio de problema à central de serviços.");

    } else if (frequencia == '' || frequencia === undefined) {
        res.status(400).send("frequencia deve ser incluso para envio de problema à central de serviços.");

    } else if (prioridade == '' || prioridade === undefined) {
        res.status(400).send("prioridade deve ser incluso para envio de problema à central de serviços.");

    } else {
        // Ao menos vazios os campos não estão, neste cenário, supostamente. Seguem os dados de forma estruturada para mensagem no card do Jira:


        const description = [
            `Solicitante: ${nome}`,
            `Empresa: ${empresa}`,
            `E-mail do solicitante: ${email}`,
            `Telefone do solicitante: ${telefone}`,
            '',
            `Protocolo do chamado: ${protocolo}`,
            '',
            `Descrição da ocorrência: ${descricao}`,
            '',
            `Data de início: ${dataInicio}`,
            `Frequência: ${frequencia}`,
            `Prioridade (percebida pelo usuário): ${prioridade}`,
            '',
            `Canal preferido: ${canal}`
        ].join('\n');

        // converte para ADF
        const descriptionADF = textToADF(description);

        const priorityMap = JSON.parse(process.env.JIRA_PRIORITY_MAP_JSON || '{}');
        const mappedPriority = priorityMap[prioridade] || 'Low';

        const jiraBody = {

            "fields": {
                project: { key: process.env.JIRA_PROJECT_KEY },
                summary: titulo,
                description: descriptionADF,
                issuetype: { name: process.env.JIRA_ISSUE_TYPE || 'Task'},
                priority: { name: mappedPriority }
            }
        };

        const jiraUrl = `${process.env.JIRA_HOST}/rest/api/3/issue`;

        const auth = Buffer.from(`${process.env.JIRA_EMAIL}:${process.env.JIRA_API_TOKEN}`).toString('base64');

        // corpo JSON para criação de JSON, esperado pelo Jira e com dados coletados pelo frontend deste site:
        fetch(jiraUrl, {
            method: 'POST',
            headers: {
                "Authorization": `Basic ${auth}`,
                "Accept": "application/json",
                "Content-Type": "application/json"
            },
            body: JSON.stringify(jiraBody)

        }).then(function (response) {
            if (!response.ok) throw response;
            return response.json();


        }).then(function (body) { // essa resposta contém a key, caminho completo até criação de issue no Jira e confirmação de que o processo foi bem-sucedido
            return res.status(201).json({
                ok: true,
                jiraKey: body.key,
                jiraUrl: body.self
            });

        }).catch(
            function (err) {

                console.error("\nErro ao enviar o chamado para o Jira:", err);

                if (err.json) {
                    err.json().then(
                        // esse if é uma tentativa de pegar código/erro
                        function (j) {
                            console.error(j);

                        }
                    );
                }


                return res.status(500).json({
                    ok: false,
                    error: "Erro ao enviar o chamado para o Jira!"
                });

            });
    }

}

module.exports = {
    criarChamado
}