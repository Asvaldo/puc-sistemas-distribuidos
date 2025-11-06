// Aguarda o HTML carregar antes de executar o script
document.addEventListener('DOMContentLoaded', () => {

    // --- Seletores do DOM ---
    const userForm = document.getElementById('user-form');
    const userListContainer = document.getElementById('user-list-container');
    const messageContainer = document.getElementById('message-container');
    
    // Inputs do formulário
    const userIdHidden = document.getElementById('userId-hidden');
    const userIdInput = document.getElementById('userId');
    const passwordInput = document.getElementById('password');
    const screenNameInput = document.getElementById('screenName');
    const bioInput = document.getElementById('bio');
    const profileImageInput = document.getElementById('profileImage');
    const followingInput = document.getElementById('following');
    const roleInput = document.getElementById('role');
    
    const submitButton = document.getElementById('submit-button');
    const clearButton = document.getElementById('clear-button');

    const API_URL = '/api/v1/users';

    // --- Funções Principais ---

    /**
     * RF02 - Busca e exibe todos os usuários
     */
    async function fetchUsers() {
        try {
            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error('Erro ao buscar usuários da API.');
            }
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
        userListContainer.innerHTML = ''; // Limpa a lista
        
        if (users.length === 0) {
            userListContainer.innerHTML = '<p>Nenhum usuário cadastrado.</p>';
            return;
        }

        users.forEach(user => {
            const userItem = document.createElement('div');
            userItem.className = 'user-item';
            
            // Informações do usuário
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
        event.preventDefault(); // Impede o recarregamento da página

        const userData = {
            userId: userIdInput.value,
            password: passwordInput.value,
            screenName: screenNameInput.value,
            bio: bioInput.value,
            profileImage: profileImageInput.value,
            following: followingInput.value,
            role: roleInput.value
        };

        const existingUserId = userIdHidden.value;
        let url = API_URL;
        let method = 'POST'; // RF01 - Criar

        if (existingUserId) {
            // Se houver um ID oculto, é uma atualização (RF04)
            url = `${API_URL}/${existingUserId}`;
            method = 'PUT';
            userData.userId = existingUserId; // Garante que o ID no body está correto
        }
        
        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData),
            });

            if (response.ok) {
                const message = (method === 'POST') ? 'Usuário criado com sucesso!' : 'Usuário atualizado com sucesso!';
                showMessage(message, false);
                resetForm();
                fetchUsers(); // Atualiza a lista
            } else {
                // Tenta ler a mensagem de erro da API
                const errorData = await response.json();
                throw new Error(errorData.message || 'Erro ao salvar usuário.');
            }
        } catch (error) {
            showMessage(`Erro: ${error.message}`, true);
        }
    }

    /**
     * Lida com cliques na lista (para Atualizar ou Excluir)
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
            });

            if (response.ok) {
                showMessage('Usuário excluído com sucesso!', false);
                fetchUsers(); // Atualiza a lista
            } else {
                throw new Error('Erro ao excluir usuário.');
            }
        } catch (error) {
            showMessage(`Erro: ${error.message}`, true);
        }
    }

    /**
     * Busca dados de um usuário (RF03) e preenche o formulário para edição (RF04)
     */
    async function populateFormForUpdate(userId) {
        try {
            const response = await fetch(`${API_URL}/${userId}`); // RF03
            if (!response.ok) {
                throw new Error('Não foi possível carregar os dados do usuário.');
            }
            const user = await response.json();

            // Preenche o formulário
            userIdHidden.value = user.userId;
            userIdInput.value = user.userId;
            userIdInput.disabled = true; // Impede a edição do ID
            passwordInput.value = user.password; // O ideal seria não re-exibir a senha
            screenNameInput.value = user.screenName;
            bioInput.value = user.bio;
            profileImageInput.value = user.profileImage;
            followingInput.value = user.following;
            roleInput.value = user.role;

            submitButton.textContent = 'Atualizar Usuário';
            window.scrollTo(0, 0); // Rola a página para o topo
        } catch (error) {
            showMessage(`Erro: ${error.message}`, true);
        }
    }

    /**
     * Limpa o formulário e o ID oculto
     */
    function resetForm() {
        userForm.reset();
        userIdHidden.value = '';
        userIdInput.disabled = false;
        submitButton.textContent = 'Criar Usuário';
    }

    /**
     * Exibe uma mensagem de sucesso (isError = false) ou erro (isError = true)
     */
    function showMessage(message, isError = false) {
        messageContainer.textContent = message;
        messageContainer.className = isError ? 'message-error' : 'message-success';
        
        // Limpa a mensagem após 5 segundos
        setTimeout(() => {
            messageContainer.textContent = '';
            messageContainer.className = '';
        }, 5000);
    }

    // --- Configuração dos Event Listeners ---
    userForm.addEventListener('submit', handleFormSubmit);
    userListContainer.addEventListener('click', handleListClick);
    clearButton.addEventListener('click', resetForm);

    // --- Inicialização ---
    fetchUsers(); // Carrega os usuários ao iniciar a página

});