// A conexão com o Firebase continua a mesma
const db = firebase.firestore();
const companiesCollection = db.collection('companies');
const donationsCollection = db.collection('donations');

// --- Referências aos elementos da página (DOM) ---
// Formulários
const productForm = document.getElementById('productForm');
const companyForm = document.getElementById('companyForm');
// Listas e Menus
const donationList = document.getElementById('donationList');
const companySelect = document.getElementById('empresaSelect');
// Abas (Views)
const donationsView = document.getElementById('donations-view');
const registerProductView = document.getElementById('register-product-view');
const registerCompanyView = document.getElementById('register-company-view');
// Links de Navegação
const navDonations = document.getElementById('nav-donations');
const navRegisterProduct = document.getElementById('nav-register-product');
const navRegisterCompany = document.getElementById('nav-register-company');


// --- FUNÇÕES QUE MOSTRAM OS DADOS NA TELA ---

// Mostra a lista de produtos na aba "Doações"
function renderDonations(snapshot) {
    donationList.innerHTML = '';
    if (snapshot.empty) {
        donationList.innerHTML = '<p>Nenhum item necessário no momento.</p>';
        return;
    }
    snapshot.forEach(doc => {
        const donation = doc.data();
        const card = document.createElement('div');
        card.classList.add('doacao-card');
        card.innerHTML = `
            <h3>${donation.item}</h3>
            <p><strong>Solicitado por:</strong> ${donation.companyName}</p>
            <p>${donation.description}</p>
        `;
        donationList.appendChild(card);
    });
}

// Atualiza o menu dropdown com as empresas
function updateCompanyDropdown(snapshot) {
    companySelect.innerHTML = '<option value="">-- Selecione sua Empresa --</option>';
    snapshot.forEach(doc => {
        const company = doc.data();
        const option = document.createElement('option');
        option.value = doc.id;
        option.textContent = company.name;
        companySelect.appendChild(option);
    });
}


// --- LÓGICA DOS FORMULÁRIOS E NAVEGAÇÃO ---

// Navegação entre as 3 abas
navDonations.addEventListener('click', (e) => {
    e.preventDefault();
    donationsView.classList.remove('hidden');
    registerProductView.classList.add('hidden');
    registerCompanyView.classList.add('hidden');

    navDonations.classList.add('active');
    navRegisterProduct.classList.remove('active');
    navRegisterCompany.classList.remove('active');
});

navRegisterProduct.addEventListener('click', (e) => {
    e.preventDefault();
    donationsView.classList.add('hidden');
    registerProductView.classList.remove('hidden');
    registerCompanyView.classList.add('hidden');

    navDonations.classList.remove('active');
    navRegisterProduct.classList.add('active');
    navRegisterCompany.classList.remove('active');
});

navRegisterCompany.addEventListener('click', (e) => {
    e.preventDefault();
    donationsView.classList.add('hidden');
    registerProductView.classList.add('hidden');
    registerCompanyView.classList.remove('hidden');

    navDonations.classList.remove('active');
    navRegisterProduct.classList.remove('active');
    navRegisterCompany.classList.add('active');
});


// Formulário para cadastrar nova empresa
companyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('companyName').value;
    const location = document.getElementById('companyLocation').value;
    if (name && location) {
        companiesCollection.add({ name, location })
            .then(() => {
                companyForm.reset();
                alert('Empresa cadastrada com sucesso! Agora você já pode cadastrar produtos.');
                // Mudar para a aba de cadastrar produto automaticamente
                navRegisterProduct.click();
            })
            .catch(err => console.error("Erro ao adicionar empresa:", err));
    }
});

// Formulário para cadastrar novo produto
productForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const companyId = companySelect.value;
    const companyName = companySelect.options[companySelect.selectedIndex].text;
    const item = document.getElementById('item').value;
    const description = document.getElementById('descricao').value;

    if (companyId && item && description) {
        donationsCollection.add({
            companyId,
            companyName,
            item,
            description,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        })
        .then(() => {
            productForm.reset();
            alert('Produto/Item publicado com sucesso na área de Doações!');
            // Mudar para a aba de doações para ver o resultado
            navDonations.click();
        })
        .catch(err => console.error("Erro ao adicionar doação:", err));
    } else {
        alert('Por favor, selecione uma empresa e preencha todos os campos.');
    }
});


// --- CARREGAMENTO INICIAL (EM TEMPO REAL) ---

// Fica "ouvindo" por novas empresas para atualizar o dropdown
companiesCollection.orderBy('name').onSnapshot(updateCompanyDropdown);

// Fica "ouvindo" por novos produtos para atualizar a lista de doações
donationsCollection.orderBy('timestamp', 'desc').onSnapshot(renderDonations);