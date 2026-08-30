document.addEventListener("DOMContentLoaded", function () {

    console.log("JavaScript carregado corretamente!");

    // ======================================================
    // INICIALIZAR MERCADO PAGO
    // ======================================================
    // Troque pela sua Public Key de teste (ou produção)
    const mp = new MercadoPago("APP_USR-3fa5324a-ab43-4f9d-8a5c-462eabeb5a9e");


    // ======================================================
    // MENU MOBILE
    // ======================================================

    const mobileBtn = document.getElementById("mobile_btn");
    const mobileMenu = document.getElementById("mobile_menu");

    if (mobileBtn && mobileMenu) {

        mobileBtn.addEventListener("click", function () {

            mobileMenu.classList.toggle("active");

            const icon = mobileBtn.querySelector("i");

            if (icon) {
                icon.classList.toggle("fa-x");
            }

        });

    }


    // ======================================================
    // ELEMENTOS DO CARRINHO
    // ======================================================

    const cart = [];

    const cartSidebar = document.getElementById("cart-sidebar");
    const cartIcon = document.getElementById("cart-icon");
    const closeCart = document.getElementById("close-cart");
    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("cart-total");
    const checkoutBtn = document.getElementById("checkout");


    // ======================================================
    // ABRIR / FECHAR CARRINHO
    // ======================================================

    if (cartIcon && cartSidebar) {
        cartIcon.addEventListener("click", function () {
            cartSidebar.classList.add("open");
        });
    }

    if (closeCart && cartSidebar) {
        closeCart.addEventListener("click", function () {
            cartSidebar.classList.remove("open");
        });
    }


    // ======================================================
    // BOTÕES "PRESENTEAR"
    // ======================================================

    const addButtons = document.querySelectorAll(".add-cart");

    addButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const name = button.dataset.name;
            const price = Number(button.dataset.price);

            if (!name) {
                console.error("O botão não possui data-name.");
                return;
            }

            if (!Number.isFinite(price) || price <= 0) {
                console.error("O botão possui um preço inválido.");
                return;
            }

            cart.push({ name: name, price: price });

            renderCart();

            if (cartSidebar) {
                cartSidebar.classList.add("open");
            }

        });

    });


    // ======================================================
    // RENDERIZAR CARRINHO
    // ======================================================

    function renderCart() {

        if (!cartItems) {
            console.error("Elemento #cart-items não encontrado.");
            return;
        }

        cartItems.innerHTML = "";

        let total = 0;

        if (cart.length === 0) {
            cartItems.innerHTML = `<p class="cart-empty">Seu carrinho está vazio.</p>`;
        }

        cart.forEach(function (item, index) {

            total += item.price;

            const itemElement = document.createElement("div");
            itemElement.className = "cart-item";

            itemElement.innerHTML = `
                <div class="cart-item-info">
                    <span>${item.name}</span>
                    <strong>R$ ${item.price.toFixed(2).replace(".", ",")}</strong>
                </div>
                <button type="button" class="remove-item" data-index="${index}">×</button>
            `;

            cartItems.appendChild(itemElement);

        });

        if (cartCount) {
            cartCount.textContent = cart.length;
        }

        if (cartTotal) {
            cartTotal.textContent = `R$ ${total.toFixed(2).replace(".", ",")}`;
        }

        document.querySelectorAll(".remove-item").forEach(function (button) {

            button.addEventListener("click", function () {

                const index = Number(button.dataset.index);
                cart.splice(index, 1);
                renderCart();

            });

        });

    }


    // ======================================================
    // CONTINUAR (abre o modal de checkout)
    // ======================================================

    const checkoutModal = document.getElementById("checkout-modal");
    const checkoutTotal = document.getElementById("checkout-total");

    if (checkoutBtn) {

        checkoutBtn.addEventListener("click", function () {

            const total = cart.reduce(function (sum, item) {
                return sum + item.price;
            }, 0);

            if (total <= 0) {
                alert("Escolha pelo menos um presente.");
                return;
            }

            if (checkoutTotal) {
                checkoutTotal.textContent = `R$ ${total.toFixed(2).replace(".", ",")}`;
            }

            if (checkoutModal) {
                checkoutModal.classList.remove("hidden");
            }

            if (cartSidebar) {
                cartSidebar.classList.remove("open");
            }

        });

    }


    // ======================================================
    // FECHAR MODAL
    // ======================================================

    const closeCheckout = document.getElementById("close-checkout");

    if (closeCheckout && checkoutModal) {
        closeCheckout.addEventListener("click", function () {
            checkoutModal.classList.add("hidden");
        });
    }

    if (checkoutModal) {
        checkoutModal.addEventListener("click", function (event) {
            if (event.target === checkoutModal) {
                checkoutModal.classList.add("hidden");
            }
        });
    }


    // ======================================================
    // GERAR PIX (envia o formulário para a API)
    // ======================================================

    const formCheckout = document.getElementById("form-checkout");
    const pixResult = document.getElementById("pix-result");
    const pixQrcode = document.getElementById("pix-qrcode");
    const pixCode = document.getElementById("pix-code");
    const pixTicket = document.getElementById("pix-ticket");
    const copyPixBtn = document.getElementById("copy-pix");
    const btnGerarPix = document.getElementById("btn-gerar-pix");

    if (formCheckout) {

        formCheckout.addEventListener("submit", async function (event) {

            event.preventDefault();

            const total = cart.reduce(function (sum, item) {
                return sum + item.price;
            }, 0);

            if (total <= 0) {
                alert("Escolha pelo menos um presente antes de continuar.");
                return;
            }

            const nome = document.getElementById("form-checkout__payerFirstName").value.trim();
            const sobrenome = document.getElementById("form-checkout__payerLastName").value.trim();
            const email = document.getElementById("form-checkout__email").value.trim();
            const cpf = document.getElementById("form-checkout__identificationNumber").value.trim();
            const cpfLimpo = cpf.replace(/\D/g, "");

            if (!nome || !sobrenome || !email || !cpf) {
                alert("Preencha todos os campos.");
                return;
            }

            if (cpfLimpo.length !== 11) {
                alert("Digite um CPF válido com 11 números.");
                return;
            }

            if (btnGerarPix) {
                btnGerarPix.disabled = true;
                btnGerarPix.textContent = "Gerando Pix...";
            }

            try {

                const response = await fetch("/api/criar-pagamento", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        valor: total,
                        nome: nome,
                        sobrenome: sobrenome,
                        email: email,
                        identificationType: "CPF",
                        identificationNumber: cpfLimpo
                    })
                });

                const data = await response.json();

                if (!response.ok || !data.success) {
                    console.error("Erro ao gerar Pix:", data);
                    alert(data.error || "Não foi possível gerar o Pix. Tente novamente.");
                    return;
                }

                // Preenche QR Code
                if (pixQrcode && data.qr_code_base64) {
                    pixQrcode.src = `data:image/jpeg;base64,${data.qr_code_base64}`;
                }

                // Preenche Pix Copia e Cola
                if (pixCode && data.qr_code) {
                    pixCode.value = data.qr_code;
                }

                // Preenche link de pagamento
                if (pixTicket && data.ticket_url) {
                    pixTicket.href = data.ticket_url;
                }

                // Esconde o formulário e mostra o resultado
                formCheckout.classList.add("hidden");

                if (pixResult) {
                    pixResult.classList.remove("hidden");
                }

            } catch (error) {

                console.error("Erro de rede ao gerar Pix:", error);
                alert("Erro de conexão. Tente novamente em instantes.");

            } finally {

                if (btnGerarPix) {
                    btnGerarPix.disabled = false;
                    btnGerarPix.textContent = "Gerar Pix";
                }

            }

        });

    }


    // ======================================================
    // COPIAR CÓDIGO PIX
    // ======================================================

    if (copyPixBtn && pixCode) {

        copyPixBtn.addEventListener("click", async function () {

            try {
                await navigator.clipboard.writeText(pixCode.value);
                copyPixBtn.textContent = "Copiado!";
                setTimeout(function () {
                    copyPixBtn.textContent = "Copiar Pix";
                }, 2000);
            } catch (error) {
                console.error("Erro ao copiar Pix:", error);
                pixCode.select();
                document.execCommand("copy");
            }

        });

    }


    // ======================================================
    // INICIAR CARRINHO
    // ======================================================

    renderCart();

});