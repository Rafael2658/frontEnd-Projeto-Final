// script.js

const form = document.getElementById("clienteForm");
const nomeInput = document.getElementById("nome");
const emailInput = document.getElementById("email");
const planoInput = document.getElementById("plano");
const cardsContainer = document.getElementById("cardsContainer");
const buscaInput = document.getElementById("busca");
const operadorTexto = document.getElementById("operador");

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

/* SUBMIT */
form.addEventListener("submit",(e)=>{

  e.preventDefault();

  const nome = nomeInput.value.trim();
  const email = emailInput.value.trim();
  const plano = planoInput.value;

  if(!nome || !email || !plano){
    alert("Preencha todos os campos");
    return;
  }

  const novoCliente = {
    nome,
    email,
    plano
  };

  clientes.push(novoCliente);

  salvarLocalStorage();

  renderizarClientes(clientes);

  form.reset();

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