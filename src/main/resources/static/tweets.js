document.addEventListener('DOMContentLoaded', () => {

    // --- Seletores do DOM ---
    const tweetForm = document.getElementById('tweet-form');
    const tweetListContainer = document.getElementById('tweet-list-container');
    const messageContainer = document.getElementById('message-container');
    
    // Inputs do formulário
    const tweetIdHidden = document.getElementById('tweetId-hidden');
    const contentInput = document.getElementById('content');
    const userIdInput = document.getElementById('userId'); // Quem está postando
    
    const submitButton = document.getElementById('submit-button');
    const clearButton = document.getElementById('clear-button');

    const API_URL = '/api/v1/tweets';

    // --- Funções Principais ---

    /**
     * RF07 - Busca e exibe todos os tweets
     */
    async function fetchTweets() {
        try {
            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error('Erro ao buscar tweets da API.');
            }
            const tweets = await response.json();
            renderTweets(tweets);
        } catch (error) {
            showMessage(`Erro: ${error.message}`, true);
        }
    }

    /**
     * Renderiza a lista de tweets na tela
     */
    function renderTweets(tweets) {
        tweetListContainer.innerHTML = ''; // Limpa a lista
        
        if (tweets.length === 0) {
            tweetListContainer.innerHTML = '<p>Nenhum tweet postado.</p>';
            return;
        }

        // Ordena por postTime mais recente (opcional, mas bom)
        tweets.sort((a, b) => new Date(b.postTime) - new Date(a.postTime));

        tweets.forEach(tweet => {
            const tweetItem = document.createElement('div');
            tweetItem.className = 'user-item'; // Reutilizando a classe CSS
            
            const postTime = new Date(tweet.postTime).toLocaleString('pt-BR');

            // Verifica se o 'user' não é nulo antes de acessar 'userId'
            const postedBy = tweet.user ? tweet.user.userId : 'Usuário Desconhecido';

            tweetItem.innerHTML = `
                <div class="user-item-info">
                    <p><strong>Conteúdo:</strong> ${tweet.content}</p>
                    <small>
                        <strong>ID:</strong> ${tweet.id} | 
                        <strong>Postado por:</strong> ${postedBy} | 
                        <strong>Em:</strong> ${postTime}
                    </small>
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
 * Adiciona um único tweet no topo da lista (prepend)
 */
function prependTweet(tweet) {
    const tweetListContainer = document.getElementById('tweet-list-container');

    const noTweetsMessage = tweetListContainer.querySelector('p');
    if (noTweetsMessage && noTweetsMessage.textContent.includes('Nenhum tweet')) {
        noTweetsMessage.remove();
    }

    const tweetItem = document.createElement('div');
    tweetItem.className = 'user-item'; // Reutilizando a classe CSS

    const postTime = new Date(tweet.postTime).toLocaleString('pt-BR');
    const postedBy = tweet.user ? tweet.user.userId : 'Usuário Desconhecido';

    tweetItem.innerHTML = `
        <div class="user-item-info">
            <p><strong>Conteúdo:</strong> ${tweet.content}</p>
            <small>
                <strong>ID:</strong> ${tweet.id} | 
                <strong>Postado por:</strong> ${postedBy} | 
                <strong>Em:</strong> ${postTime}
            </small>
        </div>
        <div class="user-item-actions">
            <button class="update-btn" data-id="${tweet.id}">Atualizar</button>
            <button class="delete-btn" data-id="${tweet.id}">Excluir</button>
        </div>
    `;

    // Adiciona o novo item no INÍCIO da lista
    tweetListContainer.prepend(tweetItem);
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
        url = `${API_URL}/${existingTweetId}`;
        method = 'PUT';
        bodyPayload = { content: contentInput.value };
    } else {
        bodyPayload = {
            content: contentInput.value,
            user: { userId: userIdInput.value }
        };
    }

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bodyPayload),
        });

        // ATUALIZAÇÃO AQUI: Lemos o JSON de resposta primeiro
        const responseData = await response.json();

        if (response.ok) {
            const message = (method === 'POST') ? 'Tweet criado com sucesso!' : 'Tweet atualizado com sucesso!';
            showMessage(message, false);
            resetForm();

            // --- ESTA É A MUDANÇA PRINCIPAL ---
            if (method === 'POST') {
                // Se foi POST (criação), usamos a resposta para adicionar o tweet no topo
                prependTweet(responseData); // responseData é o novo tweet salvo
            } else {
                // Se foi PUT (atualização), recarregamos a lista inteira
                fetchTweets(); 
            }
            // ------------------------------------

        } else {
            let errorMsg = responseData.message || 'Erro ao salvar o tweet.';
            if(response.status === 404) {
                errorMsg = `Erro: O usuário com ID '${userIdInput.value}' não foi encontrado.`;
            }
            if (responseData.errors) { // Erro da validação da senha
                errorMsg = responseData.errors[0].defaultMessage;
            }
            throw new Error(errorMsg);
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
        const tweetId = target.dataset.id;

        if (target.classList.contains('delete-btn')) {
 
            deleteTweet(tweetId);
        } else if (target.classList.contains('update-btn')) {
 
            populateFormForUpdate(tweetId);
        }
    }

    async function deleteTweet(tweetId) {
        if (!confirm(`Tem certeza que deseja excluir o tweet ID ${tweetId}?`)) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/${tweetId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                showMessage('Tweet excluído com sucesso!', false);
                fetchTweets(); 
            } else {
                throw new Error('Erro ao excluir tweet.');
            }
        } catch (error) {
            showMessage(`Erro: ${error.message}`, true);
        }
    }

    /**
     * Busca dados de um tweet (RF08) e preenche o formulário para edição (RF09)
     */
    async function populateFormForUpdate(tweetId) {
        try {
            const response = await fetch(`${API_URL}/${tweetId}`); // RF08
            if (!response.ok) {
                throw new Error('Não foi possível carregar os dados do tweet.');
            }
            const tweet = await response.json();

            // Preenche o formulário
            tweetIdHidden.value = tweet.id;
            contentInput.value = tweet.content;
            userIdInput.value = tweet.user.userId;
            
            // Desabilita o campo de usuário, pois RF09 só atualiza conteúdo [cite: 62]
            userIdInput.disabled = true; 

            submitButton.textContent = 'Atualizar Tweet';
            window.scrollTo(0, 0); 
        } catch (error) {
            showMessage(`Erro: ${error.message}`, true);
        }
    }


    function resetForm() {  //Limpa o formulário
        tweetForm.reset();
        tweetIdHidden.value = '';
        userIdInput.disabled = false; 
        submitButton.textContent = 'Criar Tweet';
    }


    function showMessage(message, isError = false) {
        messageContainer.textContent = message;
        messageContainer.className = isError ? 'message-error' : 'message-success';
        
        setTimeout(() => {
            messageContainer.textContent = '';
            messageContainer.className = '';
        }, 5000);
    }

    // --- Configuração dos Event Listeners ---
    tweetForm.addEventListener('submit', handleFormSubmit);
    tweetListContainer.addEventListener('click', handleListClick);
    clearButton.addEventListener('click', resetForm);

    fetchTweets(); // Carrega os tweets ao iniciar a página

});