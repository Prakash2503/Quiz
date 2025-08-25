document.addEventListener('DOMContentLoaded', () => {

    // IMPORTANT: Make sure this is the correct URL from your latest deployment.
    const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxHw3UYmwl3rGB8VRKln3BKWzIyGT8Kr-SopUu-Ka1ymT7qwwv46FT4zzVstDvFQyK1Wg/exec';

    const NUM_QUESTIONS_TO_ASK = 20;

    // --- References to your new HTML elements ---
    const pageRegister = document.getElementById('page-register');
    const pageQuiz = document.getElementById('page-quiz');
    const pageThankYou = document.getElementById('page-thank-you');
    const registrationForm = document.getElementById('registration-form');
    const quizForm = document.getElementById('quiz-form');
    const quizContainer = document.getElementById('quiz-container');
    const quizTeamName = document.getElementById('quiz-team-name');
    const thankYouMessage = document.getElementById('thank-you-message');
    const registerError = document.getElementById('register-error');
    const progressBar = document.getElementById('progress-bar');
    const redDustContainer = document.getElementById('red-dust-container');
    const submitBtn = quizForm.querySelector('button[type="submit"]');

    // Application state
    const appState = {
        teamDetails: null,
        questions: []
    };

    // --- Function to switch between pages ---
    function showPage(pageToShow) {
        [pageRegister, pageQuiz, pageThankYou].forEach(page => {
            page.classList.remove('active');
        });
        pageToShow.classList.add('active');
    }

    // --- Registration form logic ---
    registrationForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const teamName = document.getElementById('team-name').value.trim();
        const member1 = document.getElementById('member-1').value.trim(); // Using correct ID
        const collegeName = document.getElementById('college-name').value.trim();

        if (!teamName || !member1 || !collegeName) {
            registerError.textContent = "Please fill in all required fields.";
            return;
        }
        
        registerError.textContent = "";
        appState.teamDetails = {
            teamName,
            member1,
            member2: document.getElementById('member-2').value.trim(), // Using correct ID
            member3: document.getElementById('member-3').value.trim(), // Using correct ID
            collegeName
        };

        await loadAndDisplayQuiz();
    });

    // --- Quiz submission logic ---
    quizForm.addEventListener('submit', (e) => {
        e.preventDefault();
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';

        let score = 0;
        appState.questions.forEach((q, index) => {
            const selectedOption = document.querySelector(`input[name="q_${index}"]:checked`);
            if (selectedOption && selectedOption.value === q.answer) {
                score++;
            }
        });

        const submissionData = {
            ...appState.teamDetails,
            score,
            totalQuestions: appState.questions.length
        };

        // Send data to your Google Script
        fetch(WEB_APP_URL, {
            method: 'POST',
            mode: 'no-cors',
            cache: 'no-cache',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(submissionData)
        })
        .then(() => {
            thankYouMessage.textContent = `Your valor has been recorded, team "${appState.teamDetails.teamName}". Well done!`;
            showPage(pageThankYou);
            createRedDustEffect(); // This runs your cool dust effect
        })
        .catch((error) => {
            console.error('Error:', error);
            alert('Submission failed. Please check your internet connection and try again.');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Prove Your Valor';
        });
    });

    // --- Function to load questions and build the quiz page ---
    async function loadAndDisplayQuiz() {
        try {
            const response = await fetch('questions.json');
            if (!response.ok) throw new Error('Failed to load questions.json. Make sure the file exists.');
            
            let allQuestions = await response.json();
            allQuestions.sort(() => 0.5 - Math.random());
            appState.questions = allQuestions.slice(0, NUM_QUESTIONS_TO_ASK);

            if (appState.questions.length === 0) {
                alert("No questions could be loaded.");
                return;
            }

            quizTeamName.textContent = `Team: ${appState.teamDetails.teamName}`;
            quizContainer.innerHTML = ''; // Clear any old content

            appState.questions.forEach((q, index) => {
                const questionBlock = document.createElement('div');
                questionBlock.className = 'question-block';
                
                const questionText = document.createElement('p');
                questionText.className = 'question-text';
                questionText.textContent = `${index + 1}. ${q.question}`;
                
                const optionsContainer = document.createElement('div');
                optionsContainer.className = 'options-container';

                q.options.forEach((optionText, i) => {
                    const optionDiv = document.createElement('div');
                    optionDiv.className = 'option';
                    
                    const radio = document.createElement('input');
                    radio.type = 'radio';
                    radio.name = `q_${index}`;
                    radio.value = optionText;
                    radio.id = `q${index}_opt${i}`;
                    radio.required = true;

                    const label = document.createElement('label');
                    label.htmlFor = radio.id;
                    label.textContent = ` ${optionText}`;
                    
                    optionDiv.append(radio, label);
                    optionsContainer.appendChild(optionDiv);
                });

                questionBlock.append(questionText, optionsContainer);
                quizContainer.appendChild(questionBlock);
            });
            
            quizContainer.addEventListener('change', updateProgressBar);
            showPage(pageQuiz);

        } catch (error) {
            console.error(error);
            alert(error.message);
        }
    }

    // --- This function makes your progress bar work ---
    function updateProgressBar() {
        const answeredQuestions = quizContainer.querySelectorAll('input[type="radio"]:checked').length;
        const totalQuestions = appState.questions.length;
        const progress = totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0;
        progressBar.style.width = `${progress}%`;
    }

    // --- This function makes your "red dust" animation work ---
    function createRedDustEffect() {
        for (let i = 0; i < 50; i++) {
            const dust = document.createElement('div');
            dust.className = 'dust-particle';
            const size = Math.random() * 5 + 2;
            dust.style.width = `${size}px`;
            dust.style.height = `${size}px`;
            dust.style.left = `${Math.random() * 100}%`;
            dust.style.animationDuration = `${Math.random() * 5 + 3}s`;
            dust.style.animationDelay = `${Math.random() * 5}s`;
            redDustContainer.appendChild(dust);
        }
    }
});
