// Cole aqui a URL do Apps Script (termina em /exec) depois de publicá-lo.
const URL_PLANILHA = "https://script.google.com/macros/s/AKfycbx2zz1VIaw431a8NLmMUGfu9wcbhe5oGqC0QD4EnxkyRw5ikSQKCKS5EdjAgzfwj4G_/exec";

const form = document.getElementById("form-presenca");
const lista = document.getElementById("lista-acompanhantes");
const btnAdd = document.getElementById("add-acompanhante");
const btnEnviar = document.getElementById("btn-enviar");
const erro = document.getElementById("conf-erro");
const sucesso = document.getElementById("conf-sucesso");
const resumo = document.getElementById("conf-resumo");

function adicionarAcompanhante() {
    const linha = document.createElement("div");
    linha.className = "acomp-linha";

    const input = document.createElement("input");
    input.type = "text";
    input.className = "acomp-nome";
    input.placeholder = "Nome do acompanhante";
    input.setAttribute("aria-label", "Nome do acompanhante");

    const remover = document.createElement("button");
    remover.type = "button";
    remover.className = "acomp-remover";
    remover.setAttribute("aria-label", "Remover acompanhante");
    remover.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    remover.addEventListener("click", () => linha.remove());

    linha.append(input, remover);
    lista.appendChild(linha);
    input.focus();
}

btnAdd.addEventListener("click", adicionarAcompanhante);

function mostrarErro(msg) {
    erro.textContent = msg;
    erro.hidden = false;
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    erro.hidden = true;

    const nome = document.getElementById("nome").value.trim();
    const acompanhantes = [...document.querySelectorAll(".acomp-nome")]
        .map((i) => i.value.trim())
        .filter(Boolean);

    if (!nome) {
        mostrarErro("Digite o seu nome para confirmar.");
        document.getElementById("nome").focus();
        return;
    }

    if (URL_PLANILHA.startsWith("COLE_AQUI")) {
        mostrarErro("A URL da planilha ainda não foi configurada em confirmar.js.");
        return;
    }

    btnEnviar.disabled = true;
    btnEnviar.textContent = "Enviando...";

    try {
        // text/plain evita o pré-voo de CORS; no-cors porque o Apps Script
        // redireciona a resposta e não precisamos lê-la.
        await fetch(URL_PLANILHA, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ nome, acompanhantes }),
        });

        const total = 1 + acompanhantes.length;
        resumo.textContent =
            total === 1
                ? `Obrigada, ${nome}! Esperamos você no nosso grande dia.`
                : `Obrigada, ${nome}! Registramos ${total} pessoas no total. Esperamos vocês no nosso grande dia.`;

        form.hidden = true;
        document.querySelector(".conf-intro").hidden = true;
        sucesso.hidden = false;
    } catch (err) {
        mostrarErro("Não foi possível enviar agora. Confira sua conexão e tente de novo.");
        btnEnviar.disabled = false;
        btnEnviar.textContent = "Confirmar presença";
    }
});
