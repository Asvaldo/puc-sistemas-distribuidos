document.addEventListener('DOMContentLoaded', () => {

    const loginContainer = document.getElementById('login-container');
    const loginForm = document.getElementById('login-form');
    const loginUsernameInput = document.getElementById('login-username');
    const loginPasswordInput = document.getElementById('login-password');
    const loginMessageContainer = document.getElementById('login-message-container');
    
    const mainContent = document.getElementById('main-content');
    const logoutButton = document.getElementById('logout-button');
    
    const userForm = document.getElementById('user-form');
    const userListContainer = document.getElementById('user-list-container');
    const messageContainer = document.getElementById('message-container');
    
    // Inputs do formulário de usuário (RF01)
    const userIdHidden = document.getElementById('userId-hidden');
    const userIdInput = document.getElementById('userId');
    const passwordInput = document.getElementById('password');
    const submitButton = document.getElementById('submit-button');
    const clearButton = document.getElementById('clear-button');

    const API_URL = '/api/v1/users';

    /**
     * Função auxiliar para criar o cabeçalho de autenticação (Auth Header).
     * Pega as credenciais do sessionStorage.
     * @param {boolean} isPublic - Se true, retorna apenas Content-Type (para RF01)
     */
    function getHeaders(isPublic = false) {
        const headers = {
            'Content-Type': 'application/json',
        };

        if (!isPublic) {
            const authHeader = sessionStorage.getItem('authHeader');
            if (authHeader) {
                headers['Authorization'] = authHeader;
            }
        }
        return headers;
    }

    /**
     * Tenta fazer login.
     */
    async function handleLogin(event) {
        event.preventDefault();
        const username = loginUsernameInput.value;
        const password = loginPasswordInput.value;

        // btoa() codifica a string para Base64
        const authHeader = 'Basic ' + btoa(username + ':' + password);

        try {
            // Teste de login: Tentamos buscar a lista de usuários com as credenciais
            const response = await fetch(API_URL, {
                headers: { 'Authorization': authHeader }
            });

            if (response.ok) {
                // SUCESSO! Salva no sessionStorage e inicia o app
                sessionStorage.setItem('authHeader', authHeader);
                initializeApp();
            } else if (response.status === 401) {
                showMessage('Usuário ou senha inválidos.', true, loginMessageContainer);
            } else {
                throw new Error(`Erro ${response.status}`);
            }
        } catch (error) {
            showMessage(`Erro ao tentar logar: ${error.message}`, true, loginMessageContainer);
        }
    }

    /**
     * Faz logout (limpa o sessionStorage e recarrega a página)
     */
    function handleLogout() {
        sessionStorage.removeItem('authHeader');
        window.location.reload(); 
    }
    /**
     * Mostra o conteúdo principal e esconde o login.
     * Carrega os dados iniciais.
     */
    function initializeApp() {
        // Esconde SÓ o título e o form de login
        document.getElementById('main-title').style.display = 'none';
        document.getElementById('login-form-wrapper').style.display = 'none';
        
        // Esconde o container de mensagem do login (caso tenha um erro)
        loginMessageContainer.style.display = 'none'; 
        
        // Mostra o conteúdo principal (lista de usuários, etc.)
        mainContent.style.display = 'block';
        
        // Muda o título e o botão do user-form, que agora é para ATUALIZAÇÃO
        document.querySelector('#user-form h2').textContent = 'Gerenciar Dados de Usuário';
        submitButton.textContent = 'Atualizar Usuário';
        // Escondemos o botão "Limpar" pois ele não faz sentido aqui
        clearButton.style.display = 'none';

        // Carrega os usuários
        fetchUsers(); 
    }

    /**
     * Verifica se o usuário já está logado (no sessionStorage)
     * ao carregar a página.
     */
    function checkLoginStatus() {
        const authHeader = sessionStorage.getItem('authHeader');
        if (authHeader) {
            initializeApp(); // Se já tem credencial, pula o login
        } else {
            loginContainer.style.display = 'flex'; // Senão, mostra o login
            mainContent.style.display = 'none';
        }
    }

    // --- Funções CRUD ---

    /**
     * RF02 - Busca e exibe todos os usuários
     */
    async function fetchUsers() {
        try {
            const response = await fetch(API_URL, {
                headers: getHeaders(), 
                cache: 'no-store'
            });
            if (response.status === 401) handleLogout(); // Se a sessão expirou
            if (!response.ok) throw new Error('Erro ao buscar usuários.');
            
            const users = await response.json();
            renderUsers(users);
        } catch (error) {
            showMessage(`Erro: ${error.message}`, true);
        }
    }

    /**
     * Renderiza a lista de usuários na tela
     */
    function renderUsers(users) {
        userListContainer.innerHTML = ''; 
        if (users.length === 0) {
            userListContainer.innerHTML = '<p>Nenhum usuário cadastrado.</p>';
            return;
        }
        users.forEach(user => {
            const userItem = document.createElement('div');
            userItem.className = 'user-item';
            userItem.innerHTML = `
                <div class="user-item-info">
                    <strong>ID:</strong> ${user.userId} <br>
                    <strong>Nome:</strong> ${user.screenName} 
                    (<strong>Função:</strong> ${user.role})
                </div>
                <div class="user-item-actions">
                    <button class="update-btn" data-id="${user.userId}">Atualizar</button>
                    <button class="delete-btn" data-id="${user.userId}">Excluir</button>
                </div>
            `;
            userListContainer.appendChild(userItem);
        });
    }

    /**
     * Lida com o envio do formulário (RF01 - Criar e RF04 - Atualizar)
     */
    async function handleFormSubmit(event) {
        event.preventDefault(); 
        
        const userData = {
            userId: userIdInput.value,
            password: passwordInput.value,
            screenName: document.getElementById('screenName').value,
            bio: document.getElementById('bio').value,
            profileImage: document.getElementById('profileImage').value,
            following: document.getElementById('following').value,
            role: document.getElementById('role').value
        };

        const existingUserId = userIdHidden.value;
        let url = API_URL;
        let method = 'POST'; // RF01 - Criar
        let headers = getHeaders(true); // <-- RF01 é PÚBLICO (permitAll)

        if (existingUserId) {
            // Se houver um ID oculto, é uma atualização (RF04)
            url = `${API_URL}/${existingUserId}`;
            method = 'PUT';
            headers = getHeaders(); // <-- RF04 é AUTENTICADO
            userData.userId = existingUserId; 
        }
        
        try {
            const response = await fetch(url, {
                method: method,
                headers: headers,
                body: JSON.stringify(userData),
            });

            if (response.ok) {
                const message = (method === 'POST') ? 'Usuário criado com sucesso! (Você pode logar agora)' : 'Usuário atualizado com sucesso!';
                showMessage(message, false);
                resetForm();
                if (method === 'PUT') fetchUsers(); // Atualiza a lista só no PUT
            } else {
                const errorData = await response.json();
                let errorMsg = errorData.message || (errorData.errors ? errorData.errors[0].defaultMessage : 'Erro ao salvar.');
                throw new Error(errorMsg);
            }
        } catch (error) {
            showMessage(`Erro: ${error.message}`, true);
        }
    }

    /**
     * Lida com cliques na lista (Atualizar ou Excluir)
     */
    function handleListClick(event) {
        const target = event.target;
        const userId = target.dataset.id;

        if (target.classList.contains('delete-btn')) {
            // RF05 - Excluir Usuário
            deleteUser(userId);
        } else if (target.classList.contains('update-btn')) {
            // RF04 - Preparar para Atualizar
            populateFormForUpdate(userId);
        }
    }

    /**
     * RF05 - Exclui um usuário
     */
    async function deleteUser(userId) {
        if (!confirm(`Tem certeza que deseja excluir o usuário ${userId}?`)) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/${userId}`, {
                method: 'DELETE',
                headers: getHeaders() // <-- só ADMIN vai funcionar
            });

            if (response.ok) {
                showMessage('Usuário excluído com sucesso!', false);
                fetchUsers();
            } else if (response.status === 403) {
                // 403 Forbidden - O usuário logado não é ADMIN
                throw new Error('Ação não permitida. Apenas ADMINs podem excluir usuários.');
            } else {
                throw new Error('Erro ao excluir usuário.');
            }
        } catch (error) {
            showMessage(`Erro: ${error.message}`, true);
        }
    }

    /**
     * RF03/RF04 - Busca dados de um usuário e preenche o form
     */
    async function populateFormForUpdate(userId) {
        try {
            const response = await fetch(`${API_URL}/${userId}`, {
                headers: getHeaders(),
                cache: 'no-store' 
            }); 
            if (response.status === 401) handleLogout();
            if (!response.ok) {
                throw new Error('Não foi possível carregar os dados do usuário.');
            }
            const user = await response.json();
            
            userIdHidden.value = user.userId;
            userIdInput.value = user.userId;
            userIdInput.disabled = true; 
            passwordInput.value = ''; // Não mostramos a senha
            document.getElementById('screenName').value = user.screenName;
            document.getElementById('bio').value = user.bio;
            document.getElementById('profileImage').value = user.profileImage;
            document.getElementById('following').value = user.following;
            document.getElementById('role').value = user.role;
            submitButton.textContent = 'Atualizar Usuário';
            window.scrollTo(0, 0); 
        } catch (error) {
            showMessage(`Erro: ${error.message}`, true);
        }
    }

    /**
     * Limpa o formulário
     */
    function resetForm() {
        userForm.reset();
        userIdHidden.value = '';
        userIdInput.disabled = false;
        submitButton.textContent = 'Criar Usuário';
    }

    /**
     * Exibe uma mensagem de sucesso ou erro
     */
    function showMessage(message, isError = false, container = messageContainer) {
        container.textContent = message;
        container.className = isError ? 'message-error' : 'message-success';
        
        setTimeout(() => {
            container.textContent = '';
            container.className = '';
        }, 5000);
    }

    // --- Configuração dos Event Listeners ---
    loginForm.addEventListener('submit', handleLogin);
    logoutButton.addEventListener('click', handleLogout);
    userForm.addEventListener('submit', handleFormSubmit);
    userListContainer.addEventListener('click', handleListClick);
    clearButton.addEventListener('click', resetForm);

    // --- Inicialização ---
    checkLoginStatus(); 

});