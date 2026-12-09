const API_URL = "http://brmanempipo01:1880/ImprimeEtiquetas";

const prefixosClientes = {
    GAZIN: "GZ",
    MOTOCHEFE: "MC",
    YADEA: "YD",
    LEVAMOTORS: "LM",
    BRANCA: "MC"
};

const codigosEtiquetas = {
    BATERIA: "BTRS001",
    CONTROLADORA: "CTRL001",
    KIT: "KIT001",
    CARREGADOR: "CHRG001",
    VCU: "VCU001",
    PNEU: "PNEU001",
    CASAMENTO_IGNICAO: "IGNICAO"
};

function gerarNextNumberName(cliente, tipoEtiqueta) {

    // A etiqueta de Casamento da Ignição não utiliza Next Number do JEMS.
    // O valor especial "IGNICAO" faz o Node-RED desviar a solicitação
    // para o contador sequencial local, sem alterar as etiquetas existentes.
    if (tipoEtiqueta === "CASAMENTO_IGNICAO") {
        return "IGNICAO";
    }

    const prefixo = prefixosClientes[cliente];
    const codigoTipo = codigosEtiquetas[tipoEtiqueta];

    if (!prefixo || !codigoTipo) {
        return null;
    }

    return prefixo + codigoTipo;
}

async function imprimirEtiqueta() {

    const customerElement =
        document.getElementById("customerName");

    const tipoElement =
        document.getElementById("nextNumberName");

    const quantidadeElement =
        document.getElementById("numberOfResults");

    const printerElement =
        document.getElementById("printerNumber");


    if (!customerElement) {

        mostrarMensagem(
            "❌ Campo customerName não encontrado no HTML.",
            "erro"
        );

        return;
    }


    if (!tipoElement) {

        mostrarMensagem(
            "❌ Campo nextNumberName não encontrado no HTML.",
            "erro"
        );

        return;
    }


    if (!quantidadeElement) {

        mostrarMensagem(
            "❌ Campo numberOfResults não encontrado no HTML.",
            "erro"
        );

        return;
    }


    if (!printerElement) {

        mostrarMensagem(
            "❌ Campo printerNumber não encontrado no HTML.",
            "erro"
        );

        console.error(
            'Não existe um elemento com id="printerNumber" no HTML.'
        );

        return;
    }


    const customerName =
        customerElement.value;


    const tipoEtiqueta =
        tipoElement.value;


    const numberOfResults =
        parseInt(
            quantidadeElement.value,
            10
        );


    const printerNumber =
        parseInt(
            printerElement.value,
            10
        );


    if (!customerName) {

        mostrarMensagem(
            "⚠️ Selecione um cliente.",
            "erro"
        );

        return;
    }


    if (!tipoEtiqueta) {

        mostrarMensagem(
            "⚠️ Selecione o tipo de etiqueta.",
            "erro"
        );

        return;
    }


    if (
        isNaN(numberOfResults) ||
        numberOfResults <= 0
    ) {

        mostrarMensagem(
            "⚠️ Informe uma quantidade válida.",
            "erro"
        );

        return;
    }


    if (
        isNaN(printerNumber) ||
        printerNumber <= 0
    ) {

        mostrarMensagem(
            "⚠️ Informe o número da impressora.",
            "erro"
        );

        return;
    }


    const nextNumberName =
        gerarNextNumberName(
            customerName,
            tipoEtiqueta
        );


    if (!nextNumberName) {

        mostrarMensagem(
            "❌ Combinação de cliente e etiqueta inválida.",
            "erro"
        );

        return;
    }


    const payload = {

        customerName: customerName,

        nextNumberName: nextNumberName,

        numberOfResults: numberOfResults,

        printerNumber: printerNumber

    };


    console.log(
        "================================="
    );

    console.log(
        "JSON enviado para o Node-RED:"
    );

    console.log(
        JSON.stringify(
            payload,
            null,
            2
        )
    );

    console.log(
        "printerNumber:",
        payload.printerNumber
    );

    console.log(
        "================================="
    );


    try {

        mostrarMensagem(
            "⏳ Enviando solicitação...",
            "processando"
        );


        const response =
            await fetch(
                API_URL,
                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify(
                            payload
                        )

                }
            );


        if (!response.ok) {

            throw new Error(
                "Erro HTTP: " +
                response.status
            );

        }


        mostrarMensagem(
            "✔ Solicitação enviada com sucesso!",
            "sucesso"
        );


    } catch (error) {

        console.error(
            "Erro:",
            error
        );


        mostrarMensagem(
            "❌ Erro ao comunicar com o Node-RED.",
            "erro"
        );

    }

}


function mostrarMensagem(texto, tipo) {

    const message =
        document.getElementById(
            "message"
        );


    if (!message) {
        return;
    }


    message.innerHTML =
        texto;


    message.classList.remove(
        "sucesso",
        "erro",
        "processando"
    );


    message.classList.add(
        tipo
    );

}


function atualizarPreview() {

    const customerElement =
        document.getElementById(
            "customerName"
        );


    const tipoElement =
        document.getElementById(
            "nextNumberName"
        );


    const quantidadeElement =
        document.getElementById(
            "numberOfResults"
        );


    const printerElement =
        document.getElementById(
            "printerNumber"
        );


    const previewCustomer =
        document.getElementById(
            "previewCustomer"
        );


    const previewModel =
        document.getElementById(
            "previewModel"
        );


    const previewQtd =
        document.getElementById(
            "previewQtd"
        );


    if (
        previewCustomer &&
        customerElement
    ) {

        previewCustomer.innerText =
            customerElement.value ||
            "-";

    }


    if (
        previewModel &&
        tipoElement
    ) {

        previewModel.innerText =
            tipoElement.value ||
            "-";

    }


    if (
        previewQtd &&
        quantidadeElement
    ) {

        previewQtd.innerText =
            quantidadeElement.value ||
            "1";

    }


    if (printerElement) {

        console.log(
            "Impressora selecionada:",
            printerElement.value
        );

    }

}


document.addEventListener(
    "DOMContentLoaded",
    function () {

        const campos =
            document.querySelectorAll(
                "input, select"
            );


        campos.forEach(
            function (campo) {

                campo.addEventListener(
                    "input",
                    atualizarPreview
                );


                campo.addEventListener(
                    "change",
                    atualizarPreview
                );

            }
        );


        atualizarPreview();

    }
);