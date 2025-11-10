document.addEventListener('DOMContentLoaded', () => {

    // --- LÓGICA DE AUTENTICAÇÃO ---

    /**
     * Função auxiliar para criar o cabeçalho de autenticação (Auth Header).
     * Pega as credenciais do sessionStorage.
     */
    function getHeaders() {
        const headers = {
            'Content-Type': 'application/json',
        };
        const authHeader = sessionStorage.getItem('authHeader');
        if (authHeader) {
            headers['Authorization'] = authHeader;
        }
        return headers;
    }

    /**
     * Verifica se o usuário está logado (no sessionStorage)
     * Se não estiver, chuta ele de volta para a página de login.
     */
    function checkLoginStatus() {
        const authHeader = sessionStorage.getItem('authHeader');
        if (!authHeader) {
            alert('Você não está logado. Redirecionando para a página de login.');
            window.location.href = '/index.html'; // Volta para o login
        } else {
            // Se está logado, carrega os tweets
            fetchTweets();
        }
    }

    // --- Seletores do DOM ---
    const tweetForm = document.getElementById('tweet-form');
    const tweetListContainer = document.getElementById('tweet-list-container');
    const messageContainer = document.getElementById('message-container');
    
    // ... (outros seletores)
    const tweetIdHidden = document.getElementById('tweetId-hidden');
    const contentInput = document.getElementById('content');
    const userIdInput = document.getElementById('userId'); 
    const submitButton = document.getElementById('submit-button');
    const clearButton = document.getElementById('clear-button');

    const API_URL = '/api/v1/tweets';

    // --- Funções CRUD (Modificadas para usar getHeaders()) ---

    /**
     * RF07 - Busca e exibe todos os tweets
     */
    async function fetchTweets() {
        try {
            const response = await fetch(API_URL, {
                headers: getHeaders(),
                cache: 'no-store'
            });
            if (response.status === 401) {
                // Se a sessão expirou ou deu erro
                alert('Sua sessão expirou. Por favor, faça login novamente.');
                window.location.href = '/index.html';
                return;
            }
            if (!response.ok) throw new Error('Erro ao buscar tweets.');
            
            const tweets = await response.json();
            renderTweets(tweets);
        } catch (error) {
            showMessage(`Erro: ${error.message}`, true);
        }
    }
    
    // (A função prependTweet que fizemos antes)
    function prependTweet(tweet) {
        const tweetListContainer = document.getElementById('tweet-list-container');
        const noTweetsMessage = tweetListContainer.querySelector('p');
        if (noTweetsMessage) noTweetsMessage.remove();

        const tweetItem = document.createElement('div');
        tweetItem.className = 'user-item';
        
        const postTime = new Date(tweet.postTime).toLocaleString('pt-BR');
        const postedBy = tweet.user ? tweet.user.userId : 'Desconhecido';

        tweetItem.innerHTML = `
            <div class="user-item-info">
                <p><strong>Conteúdo:</strong> ${tweet.content}</p>
                <small><strong>ID:</strong> ${tweet.id} | <strong>Por:</strong> ${postedBy} | <strong>Em:</strong> ${postTime}</small>
            </div>
            <div class="user-item-actions">
                <button class="update-btn" data-id="${tweet.id}">Atualizar</button>
                <button class="delete-btn" data-id="${tweet.id}">Excluir</button>
            </div>
        `;
        tweetListContainer.prepend(tweetItem);
    }
    
    // (A função renderTweets não precisa de mudanças)
    function renderTweets(tweets) {
        tweetListContainer.innerHTML = '';
        if (tweets.length === 0) {
            tweetListContainer.innerHTML = '<p>Nenhum tweet postado.</p>';
            return;
        }
        tweets.sort((a, b) => new Date(b.postTime) - new Date(a.postTime));
        tweets.forEach(tweet => {
            const tweetItem = document.createElement('div');
            tweetItem.className = 'user-item';
            const postTime = new Date(tweet.postTime).toLocaleString('pt-BR');
            const postedBy = tweet.user ? tweet.user.userId : 'Usuário Desconhecido';
            tweetItem.innerHTML = `
                <div class="user-item-info">
                    <p><strong>Conteúdo:</strong> ${tweet.content}</p>
                    <small><strong>ID:</strong> ${tweet.id} | <strong>Por:</strong> ${postedBy} | <strong>Em:</strong> ${postTime}</small>
                </div>
                <div class="user-item-actions">
                    <button class="update-btn" data-id="${tweet.id}">Atualizar</button>
                    <button class="delete-btn" data-id="${tweet.id}">Excluir</button>
                </div>
            `;
            tweetListContainer.appendChild(tweetItem);
        });
    }


    /**
     * Lida com o envio do formulário (RF06 - Criar e RF09 - Atualizar)
     */
    async function handleFormSubmit(event) {
        event.preventDefault(); 

        const existingTweetId = tweetIdHidden.value;
        let url = API_URL;
        let method = 'POST'; 
        let bodyPayload = {};

        if (existingTweetId) {
            // Atualização (RF09)
            url = `${API_URL}/${existingTweetId}`;
            method = 'PUT';
            bodyPayload = { content: contentInput.value };
        } else {
            // Criação (RF06)
            bodyPayload = {
                content: contentInput.value,
                user: { userId: userIdInput.value }
            };
        }
        
        try {
            const response = await fetch(url, {
                method: method,
                headers: getHeaders(), // <-- MUDANÇA (Ambos são autenticados)
                body: JSON.stringify(bodyPayload),
            });

            const responseData = await response.json();

            if (response.ok) {
                const message = (method === 'POST') ? 'Tweet criado com sucesso!' : 'Tweet atualizado com sucesso!';
                showMessage(message, false);
                resetForm();

                if (method === 'POST') {
                    prependTweet(responseData); 
                } else {
                    fetchTweets(); 
                }
            } else {
                let errorMsg = responseData.message || 'Erro ao salvar o tweet.';
                if(response.status === 404) {
                    errorMsg = `Erro: O usuário com ID '${userIdInput.value}' não foi encontrado.`;
                }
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
        const tweetId = target.dataset.id;
        if (target.classList.contains('delete-btn')) {
            deleteTweet(tweetId); // RF10
        } else if (target.classList.contains('update-btn')) {
            populateFormForUpdate(tweetId); // RF08/RF09
        }
    }

    /**
     * RF10 - Exclui um tweet
     */
    async function deleteTweet(tweetId) {
        if (!confirm(`Tem certeza que deseja excluir o tweet ID ${tweetId}?`)) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/${tweetId}`, {
                method: 'DELETE',
                headers: getHeaders() // <-- MUDANÇA
            });

            if (response.ok) {
                showMessage('Tweet excluído com sucesso!', false);
                fetchTweets(); 
            } else if (response.status === 403) {
                 throw new Error('Ação não permitida. Você não é ADMIN.');
            }
             else {
                throw new Error('Erro ao excluir tweet.');
            }
        } catch (error) {
            showMessage(`Erro: ${error.message}`, true);
        }
    }

    /**
     * RF08/RF09 - Busca dados de um tweet e preenche o form
     */
    async function populateFormForUpdate(tweetId) {
        try {
            const response = await fetch(`${API_URL}/${tweetId}`, {
                headers: getHeaders(),
                cache: 'no-store'
            }); 
            if (response.status === 401) checkLoginStatus(); // Redireciona
            if (!response.ok) {
                throw new Error('Não foi possível carregar os dados do tweet.');
            }
            const tweet = await response.json();

            tweetIdHidden.value = tweet.id;
            contentInput.value = tweet.content;
            userIdInput.value = tweet.user.userId;
            userIdInput.disabled = true; 
            submitButton.textContent = 'Atualizar Tweet';
            window.scrollTo(0, 0); 
        } catch (error) {
            showMessage(`Erro: ${error.message}`, true);
        }
    }

    /**
     * Limpa o formulário
     */
    function resetForm() {
        tweetForm.reset();
        tweetIdHidden.value = '';
        userIdInput.disabled = false; 
        submitButton.textContent = 'Criar Tweet';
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
    tweetForm.addEventListener('submit', handleFormSubmit);
    tweetListContainer.addEventListener('click', handleListClick);
    clearButton.addEventListener('click', resetForm);

    // --- Inicialização ---
    checkLoginStatus(); // Ponto de entrada!

});