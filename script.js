// script.js

const form = document.getElementById("clienteForm");
const nomeInput = document.getElementById("nome");
const emailInput = document.getElementById("email");
const planoInput = document.getElementById("plano");
const cardsContainer = document.getElementById("cardsContainer");
const buscaInput = document.getElementById("busca");
const operadorTexto = document.getElementById("operador");

// Campos de endereço
const cepInput = document.getElementById("cep");
const logradouroInput = document.getElementById("logradouro");
const bairroInput = document.getElementById("bairro");
const cidadeInput = document.getElementById("cidade");
const ufInput = document.getElementById("uf");
const btnSalvar = document.querySelector("button[type='submit']");

let clientes = JSON.parse(localStorage.getItem("clientes_db")) || [];

/* SESSION STORAGE */
let operador = sessionStorage.getItem("operador");

if(!operador){
  operador = prompt("Digite o nome do operador:");
  sessionStorage.setItem("operador", operador);
}

operadorTexto.textContent = `Operador(a) atual: ${operador}`;

/* RENDERIZAR */
function renderizarClientes(lista){

  cardsContainer.innerHTML = "";

  lista.forEach((cliente, index)=>{

    const card = document.createElement("div");
    card.classList.add("card");
    card.classList.add(cliente.plano);

    card.innerHTML = `
      <h3>${cliente.nome}</h3>
      <p>${cliente.email}</p>
      <p>Plano: ${cliente.plano}</p>
      <p>Endereço: ${cliente.logradouro || ''}, ${cliente.bairro || ''} - ${cliente.cidade || ''}/${cliente.uf || ''}</p>
      <p>CEP: ${cliente.cep || ''}</p>

      <button class="remover">
        Remover
      </button>
    `;

    const botaoRemover = card.querySelector(".remover");

    botaoRemover.addEventListener("click", ()=>{

      clientes.splice(index,1);

      salvarLocalStorage();

      renderizarClientes(clientes);
    });

    cardsContainer.appendChild(card);

  });

}

/* SALVAR */
function salvarLocalStorage(){
  localStorage.setItem(
    "clientes_db",
    JSON.stringify(clientes)
  );
}

/* VALIDAÇÃO */
emailInput.addEventListener("blur", ()=>{

  if(!emailInput.value.includes("@")){
    emailInput.classList.add("erro");
  }else{
    emailInput.classList.remove("erro");
  }

});

// Função para simular o tempo de processamento
function simularProcessamento() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, 2000);
  });
}

// Buscar dados do CEP quando sair do campo
cepInput.addEventListener("blur", async function() {
  let cep = cepInput.value;
  cep = cep.replace(/\D/g, ""); // Limpar o CEP
  
  if(cep.length === 8) {
    // Mostrar texto de carregando nos campos
    logradouroInput.value = "Carregando...";
    bairroInput.value = "Carregando...";
    cidadeInput.value = "Carregando...";
    ufInput.value = "Carregando...";

    try {
      let resp = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      let dados = await resp.json();

      if(dados.erro) {
        throw new Error("CEP não encontrado.");
      }

      logradouroInput.value = dados.logradouro;
      bairroInput.value = dados.bairro;
      cidadeInput.value = dados.localidade;
      ufInput.value = dados.uf;

    } catch (erro) {
      alert("Erro ao consultar CEP: " + erro.message);
      logradouroInput.value = "";
      bairroInput.value = "";
      cidadeInput.value = "";
      ufInput.value = "";
    }
  }
});

/* SUBMIT */
form.addEventListener("submit", async (e)=>{

  e.preventDefault();

  const nome = nomeInput.value.trim();
  const email = emailInput.value.trim();
  const plano = planoInput.value;
  const cep = cepInput.value.trim();
  const logradouro = logradouroInput.value;
  const bairro = bairroInput.value;
  const cidade = cidadeInput.value;
  const uf = ufInput.value;

  if(!nome || !email || !plano || !cep){
    alert("Preencha todos os campos");
    return;
  }

  try {
    btnSalvar.disabled = true;
    btnSalvar.innerText = "Salvando...";

    await simularProcessamento(); // Esperar 2 segundos

    const novoCliente = {
      nome,
      email,
      plano,
      cep,
      logradouro,
      bairro,
      cidade,
      uf
    };

    clientes.push(novoCliente);

    salvarLocalStorage();

    renderizarClientes(clientes);

    form.reset();
  } catch(err) {
    alert("Ocorreu um erro ao salvar o cliente.");
    console.log(err);
  } finally {
    // Voltar o botão ao estado normal
    btnSalvar.disabled = false;
    btnSalvar.innerText = "Salvar Cliente";
  }

});

/* FILTRO */
buscaInput.addEventListener("input", ()=>{

  const valor = buscaInput.value.toLowerCase();

  const filtrados = clientes.filter((cliente)=>
    cliente.nome.toLowerCase().includes(valor)
  );

  renderizarClientes(filtrados);

});

/* INICIAR */
renderizarClientes(clientes);