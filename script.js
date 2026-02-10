document.addEventListener('DOMContentLoaded', () => {
    const sections = {
        'essay-btn': 'essay-section',
        'precise-btn': 'precise-section',
        'comprehension-btn': 'comprehension-section',
    };

    const essayBtn = document.getElementById('essay-btn');
    const preciseBtn = document.getElementById('precise-btn');
    const comprehensionBtn = document.getElementById('comprehension-btn');
    const essayEvaluateBtn = document.getElementById('evaluate-essay-btn');
    const preciseEvaluateBtn = document.getElementById('evaluate-precise-btn');
    const comprehensionEvaluateBtn = document.getElementById('evaluate-comprehension-btn');
    const geminiModal = document.getElementById('gemini-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');

    const essayTextarea = document.getElementById('essay-text');
    const preciseTextarea = document.getElementById('precise-text');
    const comprehensionTextArea = document.getElementById('comprehension-text');
    const essayWordCount = document.getElementById('essay-word-count');
    const preciseWordCount = document.getElementById('precise-word-count');
    const geminiOutput = document.getElementById('gemini-output');

    const timerElement = document.getElementById('timer');
    const toggleTimerBtn = document.getElementById('toggle-timer-btn');
    const initialTime = 60 * 60; // 1 hour in seconds
    let timeRemaining = initialTime;
    let timerInterval;
    let isTimerRunning = false;

    const apiKey="AIzaSyAap_LoDDUP7p3VShFV6uOyXH53V_UWdpA"
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const updateTimer = () => {
        const hours = Math.floor(timeRemaining / 3600);
        const minutes = Math.floor((timeRemaining % 3600) / 60);
        const seconds = timeRemaining % 60;

        const formattedTime = [
            hours.toString().padStart(2, '0'),
            minutes.toString().padStart(2, '0'),
            seconds.toString().padStart(2, '0')
        ].join(':');

        timerElement.textContent = formattedTime;

        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            timerElement.textContent = "Time's up!";
            isTimerRunning = false;
            toggleTimerBtn.textContent = 'Restart';
            toggleTimerBtn.disabled = true;
            document.querySelectorAll('textarea, input').forEach(el => el.disabled = true);
        } else {
            timeRemaining--;
        }
    };

    const startTimer = () => {
        if (timerInterval) clearInterval(timerInterval);
        timerInterval = setInterval(updateTimer, 1000);
        
    };
    
    const toggleTimer = () => {
        if (!isTimerRunning) {
            startTimer();
            toggleTimerBtn.textContent = 'Pause';
            isTimerRunning = true;
            
        } else {
            clearInterval(timerInterval);
            toggleTimerBtn.textContent = 'Start';
            isTimerRunning = false;
        }
    };

    const updateWordCount = (textarea, wordCountElement, limit) => {
        const text = textarea.value.trim();
        const words = text === "" ? [] : text.split(/\s+/);
        const count = words.length;
        const remaining = limit - count;
        wordCountElement.textContent = Math.max(0, remaining);

        if (count > limit) {
            const limitedWords = words.slice(0, limit);
            textarea.value = limitedWords.join(' ') + ' ';
        }
    };

    const showSection = (sectionId, buttonId) => {
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(sectionId).classList.add('active');

        document.querySelectorAll('button:not(#toggle-timer-btn,#evaluate-essay-btn,#evaluate-precise-btn,#evaluate-comprehension-btn)').forEach(btn => {
            btn.classList.remove('bg-blue-600', 'hover:bg-blue-700', 'text-white');
                    btn.classList.add('bg-gray-700', 'hover:bg-gray-600', 'text-white');
        });
        document.getElementById(buttonId).classList.remove('bg-gray-700', 'hover:bg-gray-600', 'text-white');
                document.getElementById(buttonId).classList.add('bg-blue-600', 'hover:bg-blue-700', 'text-white');
    };

    const generateTextWithGeminiForEssay = async () => {
        const prompt = essayTextarea.value.trim();
        const title= document.getElementById('essay-title').value.trim();
        if (!prompt) {
            geminiOutput.innerHTML = `<p class="text-red-400">Please enter a keyword.</p>`;
            return;
        }
        
        geminiOutput.innerHTML = `<p class="text-blue-400 animate-pulse">Generating...</p>`;
        
        const userQuery = `You are a Competitive exam evaluator, you have to evaluate the essay: "${prompt}" on topic: "${title}" based on the criteria which follows:- Grammatical error as priority 1, spelling mistake as priority 2, word count between 280-300 as priority 3, content of essay revelent to topic and follows introduction, body, conclusion as priority 4.Provide the proper feedback on essay with its all mistake based on criteria and also provide suggestions to improve it, then give the marks out of 30 based on the criteria. Also give the ouptput in proper format as an evaluator.`;
        const payload = {
            contents: [{ parts: [{ text: userQuery }] }]
        };

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error("Detailed Error:", errorData);
                geminiOutput.innerHTML = `<p class="text-red-400">Error ${response.status}: ${errorData.error.message}</p>`;
                return;
            }

            const result = await response.json();
            const generatedText = result?.candidates?.[0]?.content?.parts?.[0]?.text || "Failed to generate.";
            geminiOutput.innerHTML = `<textarea rows="15" class="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-700 text-white">${generatedText}</textarea>`;
        } catch (error) {
            geminiOutput.innerHTML = `<p class="text-red-400">Error generating content. Please try again.</p>`;
            console.error("Error calling Gemini API:", error);
        }
    };

    const generateTextWithGeminiForPrecise = async () => {
        const prompt = preciseTextarea.value.trim();
        const title= document.getElementById('precise-passage').value.trim();
        if (!prompt) {
            geminiOutput.innerHTML = `<p class="text-red-400">Please enter a keyword.</p>`;
            return;
        }
        
        geminiOutput.innerHTML = `<p class="text-blue-400 animate-pulse">Generating...</p>`;
        
        const userQuery = `You are a Competitive exam evaluator, you have to evaluate the precis: "${prompt}" on Passage: "${title}" based on the criteria which follows:- Title relevant to passage and Grammatical error, spelling mistake, word count between 180-200, Clarity, conciseness, accuracy and coherence of precis revelent to Passage.Provide the proper feedback on precis with its all mistakes based on criteria and also provide suggestions to improve it, then give the marks out of 30 based on the criteria. Also give the ouptput in proper format as an evaluator.`;
        const payload = {
            contents: [{ parts: [{ text: userQuery }] }]
        };

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const result = await response.json();
            const generatedText = result?.candidates?.[0]?.content?.parts?.[0]?.text || "Failed to generate.";
            geminiOutput.innerHTML = `<textarea rows="15" class="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-700 text-white">${generatedText}</textarea>`;
        } catch (error) {
            geminiOutput.innerHTML = `<p class="text-red-400">Error generating content. Please try again.</p>`;
            console.error("Error calling Gemini API:", error);
        }
    };

    const generateTextWithGeminiForComprehension = async () => {
        const prompt = comprehensionTextArea.value.trim();
        const title= document.getElementById('comprehension-passage').value.trim();
        if (!prompt) {
            geminiOutput.innerHTML = `<p class="text-red-400">Please enter a keyword.</p>`;
            return;
        }
        
        geminiOutput.innerHTML = `<p class="text-blue-400 animate-pulse">Generating...</p>`;
        
        const userQuery = `You are a Competitive exam evaluator, you have to evaluate the Comprehension: "${prompt}" on Passage: "${title}" based on the criteria which follows:- Each questions asked has to be answered based on the passage and all the answers should be properly marked and relevant to the passage.Provide the proper feedback with its all mistakes based on criteria and also provide suggestions to improve it, then give the marks out of 40 based on the criteria. Also give the ouptput in proper format as an evaluator.`;
        const payload = {
            contents: [{ parts: [{ text: userQuery }] }]
        };

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const result = await response.json();
            const generatedText = result?.candidates?.[0]?.content?.parts?.[0]?.text || "Failed to generate.";
            geminiOutput.innerHTML = `<textarea rows="15" class="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-700 text-white">${generatedText}</textarea>`;
        } catch (error) {
            geminiOutput.innerHTML = `<p class="text-red-400">Error generating content. Please try again.</p>`;
            console.error("Error calling Gemini API:", error);
        }
    };

    // Event Listeners
    essayBtn.addEventListener('click', () => showSection('essay-section', 'essay-btn'));
    preciseBtn.addEventListener('click', () => showSection('precise-section', 'precise-btn'));
    comprehensionBtn.addEventListener('click', () => showSection('comprehension-section', 'comprehension-btn'));
    toggleTimerBtn.addEventListener('click', toggleTimer);
    essayEvaluateBtn.addEventListener('click', () => {
        geminiModal.style.display = 'flex';        
        generateTextWithGeminiForEssay();
        showSection('essay-section', 'essay-btn'); // Maintain current section highlighting
    });
    preciseEvaluateBtn.addEventListener('click', () => {
        geminiModal.style.display = 'flex';        
        generateTextWithGeminiForPrecise();
        showSection('precise-section', 'precise-btn'); // Maintain current section highlighting
    });

    comprehensionEvaluateBtn.addEventListener('click', () => {
        geminiModal.style.display = 'flex';        
        generateTextWithGeminiForComprehension();
        showSection('comprehension-section', 'comprehension-btn'); // Maintain current section highlighting
    });

    // Close the modal
    modalCloseBtn.addEventListener('click', () => {
        geminiModal.style.display = 'none';
    });

    // Event Listeners for Word Count
    essayTextarea.addEventListener('input', () => updateWordCount(essayTextarea, essayWordCount, 300));
    preciseTextarea.addEventListener('input', () => updateWordCount(preciseTextarea, preciseWordCount, 200));

    // Initial setup
    updateWordCount(essayTextarea, essayWordCount, 300);
    updateWordCount(preciseTextarea, preciseWordCount, 200);
    showSection('essay-section', 'essay-btn'); // Ensure essay is active by default
    // startTimer();
});