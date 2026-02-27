// ==========================================
// Tabs Controller - Managing Both Chat Modes
// ==========================================

let currentTab = 'quick';
let quickChatInitialized = false;
let assessmentChatInitialized = false;

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    initializeTabs();
    initializeQuickChat();
});

// Initialize tabs system
function initializeTabs() {
    // Set up tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tabName = this.id.replace('tab-', '');
            switchTab(tabName);
        });
    });
    
    // Show quick tab by default
    switchTab('quick');
}

// Switch between tabs
function switchTab(tabName) {
    currentTab = tabName;
    
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById('tab-' + tabName).classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById('content-' + tabName).classList.add('active');
    
    // Initialize the appropriate chat
    if (tabName === 'quick' && !quickChatInitialized) {
        initializeQuickChat();
        quickChatInitialized = true;
    } else if (tabName === 'assessment' && !assessmentChatInitialized) {
        initializeAssessmentChat();
        assessmentChatInitialized = true;
    }
    
    // Close info panel when switching tabs
    document.getElementById('infoPanel').classList.remove('active');
}

// ==========================================
// Quick Chat Mode (Original Chatbot)
// ==========================================

let quickMessageCount = 0;

function initializeQuickChat() {
    const welcomeMessage = 'السلام عليكم! 👋\n\nأنا مساعدك الافتراضي المتطور للتغذية الصحية لمرضى السكري 🩺\n\n📚 **مبني على مراجع طبية موثقة**:\n• إرشادات ADA 2026\n• نصائح مركز صلالة الصحي\n• بروتوكولات MNT المعتمدة\n\n💬 **يمكنني مساعدتك في**:\n• تقييم الأطعمة (مسموح/ممنوع)\n• خطط وجبات مفصلة\n• حساب الكربوهيدرات\n• طريقة الطبق الصحي\n• قراءة البطاقات الغذائية\n\nما هو سؤالك؟ 😊';
    
    addBotMessageQuick(welcomeMessage, true);
    
    // Enable input
    document.getElementById('userInputQuick').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessageQuick();
        }
    });
    
    // Show quick suggestions
    setTimeout(() => {
        document.getElementById('quickSuggestions').style.display = 'flex';
    }, 1000);
}

function sendMessageQuick() {
    const input = document.getElementById('userInputQuick');
    const message = input.value.trim();
    
    if (message === '') return;
    
    // Hide quick suggestions after first message
    document.getElementById('quickSuggestions').style.display = 'none';
    
    // Add user message
    addUserMessageQuick(message);
    
    // Clear input
    input.value = '';
    
    // Show typing indicator
    showTypingQuick();
    
    // Process message and respond
    setTimeout(() => {
        const response = processMessage(message); // Uses original chatbot.js
        hideTypingQuick();
        addBotMessageQuick(response);
    }, 1000 + Math.random() * 1000);
    
    quickMessageCount++;
}

function sendQuickMessageToChat(message) {
    document.getElementById('userInputQuick').value = message;
    sendMessageQuick();
}

function addBotMessageQuick(message, isWelcome = false) {
    const chatMessages = document.getElementById('chatMessagesQuick');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    if (isWelcome) {
        messageDiv.classList.add('welcome-message');
    }
    
    const formattedMessage = formatMessageContent(message);
    
    messageDiv.innerHTML = `
        <div class="bot-avatar-small">
            <i class="fas fa-user-md"></i>
        </div>
        <div class="message-bubble">
            <div class="message-content">${formattedMessage}</div>
            <div class="message-time">${getCurrentTime()}</div>
        </div>
    `;
    chatMessages.appendChild(messageDiv);
    scrollToBottomQuick();
}

function addUserMessageQuick(message) {
    const chatMessages = document.getElementById('chatMessagesQuick');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user-message';
    messageDiv.innerHTML = `
        <div class="message-content">${escapeHtml(message)}</div>
        <div class="message-time">${getCurrentTime()}</div>
    `;
    chatMessages.appendChild(messageDiv);
    scrollToBottomQuick();
}

function showTypingQuick() {
    document.getElementById('typingIndicatorQuick').classList.add('active');
    scrollToBottomQuick();
}

function hideTypingQuick() {
    document.getElementById('typingIndicatorQuick').classList.remove('active');
}

function scrollToBottomQuick() {
    const chatMessages = document.getElementById('chatMessagesQuick');
    setTimeout(() => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 100);
}

// ==========================================
// Assessment Chat Mode (AGP-Based)
// ==========================================

function initializeAssessmentChat() {
    // Show welcome and start assessment
    showWelcomeMessageAssessment();
    
    // Enable input
    document.getElementById('userInputAssessment').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessageAssessment();
        }
    });
}

function showWelcomeMessageAssessment() {
    const welcomeQ = questionnaire[0]; // From agp-chatbot.js
    addBotMessageAssessment(welcomeQ.question, true);
    showOptionsAssessment(welcomeQ.options);
}

function sendMessageAssessment() {
    const input = document.getElementById('userInputAssessment');
    const message = input.value.trim();
    
    if (message === '') return;
    
    // Add user message
    addUserMessageAssessment(message);
    input.value = '';
    
    // Process response
    processResponseAssessment(message);
}

function processResponseAssessment(message) {
    showTypingAssessment();
    
    setTimeout(() => {
        hideTypingAssessment();
        
        if (!isCollectingData) {
            // Handle welcome responses
            if (message.includes('ابدأ الآن') || message.includes('نعم')) {
                startQuestionnaireAssessment();
            } else if (message.includes('TIR')) {
                showTIREducationAssessment();
            }
        } else {
            // Handle questionnaire responses
            handleQuestionnaireResponseAssessment(message);
        }
    }, 1000);
}

function startQuestionnaireAssessment() {
    isCollectingData = true;
    currentQuestionIndex = 2;
    document.getElementById('progressContainer').style.display = 'flex';
    askNextQuestionAssessment();
}

function showTIREducationAssessment() {
    const tirQ = questionnaire[1];
    addBotMessageAssessment(tirQ.question);
    
    // Show TIR graph image
    if (tirQ.image) {
        showMealImageAssessment(tirQ.image);
    }
    
    showOptionsAssessment(tirQ.options);
}

function askNextQuestionAssessment() {
    if (currentQuestionIndex >= questionnaire.length) {
        finishQuestionnaireAssessment();
        return;
    }
    
    const question = questionnaire[currentQuestionIndex];
    
    if (question.type === 'intro' || question.type === 'education') {
        currentQuestionIndex++;
        askNextQuestionAssessment();
        return;
    }
    
    addBotMessageAssessment(question.question);
    
    // Show image if available
    if (question.image) {
        showMealImageAssessment(question.image);
    }
    
    // Show educational note if available
    if (question.educationalNote) {
        setTimeout(() => {
            addBotMessageAssessment(`💡 **نصيحة**: ${question.educationalNote}`);
        }, 500);
    }
    
    // Show options if available
    if (question.options && question.options.length > 0) {
        setTimeout(() => {
            showOptionsAssessment(question.options);
        }, question.educationalNote ? 1000 : 500);
    }
}

function handleQuestionnaireResponseAssessment(message) {
    const question = questionnaire[currentQuestionIndex];
    
    if (question.field) {
        saveResponse(question.field, message);
    }
    
    const progress = Math.round((currentQuestionIndex / questionnaire.length) * 100);
    updateProgressAssessment(progress);
    
    currentQuestionIndex++;
    askNextQuestionAssessment();
}

function finishQuestionnaireAssessment() {
    patientData.completed = true;
    isCollectingData = false;
    document.getElementById('progressContainer').style.display = 'none';
    
    addBotMessageAssessment('✅ **رائع! انتهيت من الأسئلة!**\n\nجاري تحليل بياناتك وإعداد خطتك الشخصية... 📊');
    
    setTimeout(() => {
        const plan = generatePersonalizedPlan(patientData);
        displayPersonalizedPlanAssessment(plan);
    }, 2000);
}

function displayPersonalizedPlanAssessment(plan) {
    addBotMessageAssessment(plan.greeting);
    
    if (plan.patterns.length > 0) {
        plan.patterns.forEach((pattern, index) => {
            setTimeout(() => {
                let message = `## ${pattern.title}\n\n${pattern.description}\n\n`;
                
                if (pattern.analysis) {
                    message += pattern.analysis.join('\n') + '\n\n';
                }
                
                if (pattern.recommendations.immediate) {
                    message += '### 💡 التوصيات الفورية:\n\n';
                    message += pattern.recommendations.immediate.join('\n') + '\n\n';
                }
                
                if (pattern.recommendations.dietary) {
                    message += pattern.recommendations.dietary.join('\n') + '\n\n';
                }
                
                if (pattern.avoidFoods) {
                    message += pattern.avoidFoods.join('\n');
                }
                
                addBotMessageAssessment(message);
            }, index * 2000);
        });
    }
    
    setTimeout(() => {
        if (plan.recommendations.breakfast.length > 0) {
            addBotMessageAssessment('### 🌅 نصائح خاصة بفطورك:\n\n' + plan.recommendations.breakfast.join('\n'));
        }
    }, plan.patterns.length * 2000 + 1000);
    
    setTimeout(() => {
        if (plan.recommendations.beverages.length > 0) {
            addBotMessageAssessment('### 🥤 نصائح المشروبات:\n\n' + plan.recommendations.beverages.join('\n'));
        }
    }, plan.patterns.length * 2000 + 2000);
    
    setTimeout(() => {
        if (plan.recommendations.lifestyle.length > 0) {
            addBotMessageAssessment('### 💪 نمط الحياة:\n\n' + plan.recommendations.lifestyle.join('\n'));
        }
    }, plan.patterns.length * 2000 + 3000);
    
    setTimeout(() => {
        addBotMessageAssessment(plan.actionPlan.join('\n'));
    }, plan.patterns.length * 2000 + 4000);
    
    setTimeout(() => {
        addBotMessageAssessment(plan.educationalTips.join('\n'));
    }, plan.patterns.length * 2000 + 5000);
    
    setTimeout(() => {
        addBotMessageAssessment(plan.followUp.join('\n'));
    }, plan.patterns.length * 2000 + 6000);
    
    setTimeout(() => {
        addBotMessageAssessment(
            '🎉 **تهانينا على إكمال تقييمك!**\n\n' +
            '💾 يمكنك حفظ هذه الخطة ومشاركتها مع طبيبك.\n\n' +
            '📞 **تحتاج مزيد من المساعدة؟**\n' +
            '• انتقل لتبويب "أسئلة سريعة" للاستفسارات\n' +
            '• أو ابدأ تقييم جديد\n\n' +
            '💚 **نتمنى لك رحلة صحية موفقة!**'
        );
        
        showOptionsAssessment(['ابدأ تقييم جديد', 'انتقل للأسئلة السريعة']);
    }, plan.patterns.length * 2000 + 7000);
}

function showOptionsAssessment(options) {
    const optionsContainer = document.getElementById('chatOptions');
    optionsContainer.innerHTML = '';
    
    options.forEach(option => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = option;
        btn.onclick = () => selectOptionAssessment(option);
        optionsContainer.appendChild(btn);
    });
    
    optionsContainer.classList.add('active');
    scrollToBottomAssessment();
}

function selectOptionAssessment(option) {
    document.getElementById('chatOptions').classList.remove('active');
    
    if (option === 'انتقل للأسئلة السريعة') {
        switchTab('quick');
        return;
    }
    
    if (option === 'ابدأ تقييم جديد') {
        // Reset and restart
        patientData = {
            name: '', age: '', diabetesType: '', glucosePattern: '',
            peakTime: '', currentMeals: { breakfast: '', lunch: '', dinner: '', snacks: '' },
            mealtimes: { breakfast: '', lunch: '', dinner: '' },
            physicalActivity: '', medications: '', challenges: [],
            preferences: { cultural: '', foodAccess: '', willingnessToChange: '' },
            completed: false
        };
        isCollectingData = false;
        currentQuestionIndex = 0;
        
        document.getElementById('chatMessagesAssessment').innerHTML = '';
        showWelcomeMessageAssessment();
        return;
    }
    
    addUserMessageAssessment(option);
    processResponseAssessment(option);
}

function updateProgressAssessment(percent) {
    const progressBar = document.getElementById('progressBar');
    progressBar.style.width = percent + '%';
    document.getElementById('progressText').textContent = percent + '%';
}

function showMealImageAssessment(imageName) {
    const imageMap = {
        'breakfast-options': 'images/breakfast-options.svg',
        'plate-method': 'images/plate-method.svg',
        'tir-graph': 'images/tir-graph.svg',
        'carb-counting': 'images/carb-counting.svg',
        'breakfast': '🍳',
        'lunch': '🍽️',
        'dinner': '🌙'
    };
    
    const imageDiv = document.createElement('div');
    imageDiv.className = 'meal-image';
    
    // Check if it's an SVG image or emoji
    if (imageMap[imageName] && imageMap[imageName].endsWith('.svg')) {
        imageDiv.innerHTML = `<img src="${imageMap[imageName]}" alt="${imageName}" style="max-width: 100%; height: auto; border-radius: 15px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">`;
    } else {
        imageDiv.innerHTML = `<div class="image-placeholder">${imageMap[imageName] || '🍴'}</div>`;
    }
    
    document.getElementById('chatMessagesAssessment').appendChild(imageDiv);
    scrollToBottomAssessment();
}

function addBotMessageAssessment(message, isWelcome = false) {
    const chatMessages = document.getElementById('chatMessagesAssessment');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    if (isWelcome) {
        messageDiv.classList.add('welcome-message');
    }
    
    const formattedMessage = formatMessageContent(message);
    
    messageDiv.innerHTML = `
        <div class="bot-avatar-small">
            <i class="fas fa-user-md"></i>
        </div>
        <div class="message-bubble">
            <div class="message-content">${formattedMessage}</div>
            <div class="message-time">${getCurrentTime()}</div>
        </div>
    `;
    chatMessages.appendChild(messageDiv);
    scrollToBottomAssessment();
}

function addUserMessageAssessment(message) {
    const chatMessages = document.getElementById('chatMessagesAssessment');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user-message';
    messageDiv.innerHTML = `
        <div class="message-content">${escapeHtml(message)}</div>
        <div class="message-time">${getCurrentTime()}</div>
    `;
    chatMessages.appendChild(messageDiv);
    scrollToBottomAssessment();
}

function showTypingAssessment() {
    document.getElementById('typingIndicatorAssessment').classList.add('active');
    scrollToBottomAssessment();
}

function hideTypingAssessment() {
    document.getElementById('typingIndicatorAssessment').classList.remove('active');
}

function scrollToBottomAssessment() {
    const chatMessages = document.getElementById('chatMessagesAssessment');
    setTimeout(() => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 100);
}

// ==========================================
// Shared Utility Functions
// ==========================================

function formatMessageContent(text) {
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>')
        .replace(/### (.*?)<br>/g, '<h3>$1</h3>')
        .replace(/## (.*?)<br>/g, '<h2>$1</h2>');
}

function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

function toggleInfo() {
    document.getElementById('infoPanel').classList.toggle('active');
}

function toggleEmoji() {
    alert('ميزة الرموز التعبيرية قيد التطوير! 😊');
}
