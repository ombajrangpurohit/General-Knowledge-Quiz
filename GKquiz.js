        // DOM elements
        const startScreen = document.getElementById('start-screen');
        const quizScreen = document.getElementById('quiz-screen');
        const endScreen = document.getElementById('end-screen');
        const loader = document.getElementById('loader');

        const startBtn = document.getElementById('start-btn');
        const restartBtn = document.getElementById('restart-btn');
        const submitBtn = document.getElementById('submit-btn');
        const nextBtn = document.getElementById('next-btn');
        const timerSelection = document.getElementById('timer-selection');

        const questionCounterEl = document.getElementById('question-counter');
        const scoreEl = document.getElementById('score');
        const questionTextEl = document.getElementById('question-text');
        const answerButtonsEl = document.getElementById('answer-buttons');
        const finalScoreEl = document.getElementById('final-score');
        const timerEl = document.getElementById('timer');

        // State variables
        let currentQuestionIndex, score, quizData, selectedAnswer, timer, timeLeft;
        let timeLimit = 30; // Default time limit

        // Event listeners
        startBtn.addEventListener('click', startQuiz);
        restartBtn.addEventListener('click', startQuiz);
        submitBtn.addEventListener('click', submitAnswer);
        nextBtn.addEventListener('click', () => {
            currentQuestionIndex++;
            showNextQuestion();
        });
        timerSelection.addEventListener('click', (e) => {
            if (e.target.classList.contains('timer-btn')) {
                document.querySelectorAll('.timer-btn').forEach(btn => btn.classList.remove('active'));
                e.target.classList.add('active');
                timeLimit = parseInt(e.target.dataset.time);
            }
        });
        
        // Utility to decode HTML entities
        function decodeHTMLEntities(text) {
            const textArea = document.createElement('textarea');
            textArea.innerHTML = text;
            return textArea.value;
        }

        async function fetchQuestions() {
            try {
                const response = await fetch('https://opentdb.com/api.php?amount=10&type=multiple');
                if (!response.ok) throw new Error('Network response was not ok');
                const data = await response.json();
                
                return data.results.map(item => {
                    const incorrectAnswers = item.incorrect_answers.map(answer => ({ text: decodeHTMLEntities(answer), correct: false }));
                    const correctAnswer = { text: decodeHTMLEntities(item.correct_answer), correct: true };
                    const allAnswers = [...incorrectAnswers, correctAnswer];
                    allAnswers.sort(() => Math.random() - 0.5); 
                    
                    return {
                        question: decodeHTMLEntities(item.question),
                        answers: allAnswers
                    };
                });
            } catch (error) {
                console.error("Failed to fetch questions:", error);
                return [{ question: 'Error fetching questions. Please try again later.', answers: [] }];
            }
        }

        async function startQuiz() {
            startScreen.classList.add('hidden');
            endScreen.classList.add('hidden');
            quizScreen.classList.add('hidden');
            loader.classList.remove('hidden');

            quizData = await fetchQuestions();
            
            loader.classList.add('hidden');
            quizScreen.classList.remove('hidden');

            currentQuestionIndex = 0;
            score = 0;
            updateScoreDisplay();
            showNextQuestion();
        }

        function startTimer() {
            if (timeLimit === 0) {
                timerEl.classList.add('hidden');
                return;
            }
            timerEl.classList.remove('hidden');
            timeLeft = timeLimit;
            timerEl.textContent = `Time: ${timeLeft}`;
            timerEl.classList.remove('text-red-500'); // Reset color
            
            timer = setInterval(() => {
                timeLeft--;
                timerEl.textContent = `Time: ${timeLeft}`;
                if (timeLeft <= 10) {
                    timerEl.classList.add('text-red-500');
                }
                if (timeLeft <= 0) {
                    clearInterval(timer);
                    timeUp();
                }
            }, 1000);
        }

        function timeUp() {
            // Reveal the correct answer without awarding points
            Array.from(answerButtonsEl.children).forEach(button => {
                setStatusClass(button, button.dataset.correct === "true");
                button.disabled = true;
            });
            
            submitBtn.classList.add('hidden');
            nextBtn.classList.remove('hidden');
        }

        function showNextQuestion() {
            resetState();
            if (currentQuestionIndex < quizData.length) {
                showQuestion(quizData[currentQuestionIndex]);
                questionCounterEl.innerText = `Question ${currentQuestionIndex + 1}/${quizData.length}`;
                startTimer();
            } else {
                showResults();
            }
        }

        function showQuestion(question) {
            questionTextEl.innerText = question.question;
            if (!question.answers.length) {
                submitBtn.classList.add('hidden');
                nextBtn.classList.add('hidden');
                return;
            }
            question.answers.forEach(answer => {
                const button = document.createElement('button');
                button.innerText = answer.text;
                button.classList.add('answer-btn', 'w-full', 'bg-slate-700', 'hover:bg-slate-600', 'text-white', 'font-medium', 'py-3', 'px-4', 'rounded-lg', 'border-2', 'border-slate-600');
                if (answer.correct) {
                    button.dataset.correct = answer.correct;
                }
                button.addEventListener('click', selectAnswer);
                answerButtonsEl.appendChild(button);
            });
        }

        function resetState() {
            clearInterval(timer);
            selectedAnswer = null;
            submitBtn.disabled = true;
            submitBtn.classList.remove('hidden');
            nextBtn.classList.add('hidden');
            while (answerButtonsEl.firstChild) {
                answerButtonsEl.removeChild(answerButtonsEl.firstChild);
            }
        }

        function selectAnswer(e) {
            Array.from(answerButtonsEl.children).forEach(button => {
                button.classList.remove('selected');

            });
            
            selectedAnswer = e.target;
            selectedAnswer.classList.add('selected');
            submitBtn.disabled = false;
        }

        function submitAnswer() {
            clearInterval(timer);
            if (!selectedAnswer) return;

            const isCorrect = selectedAnswer.dataset.correct === "true";
            if (isCorrect) {
                score++;
                updateScoreDisplay();
            }

            Array.from(answerButtonsEl.children).forEach(button => {
                setStatusClass(button, button.dataset.correct === "true");
                button.disabled = true;
            });
            
            submitBtn.classList.add('hidden');
            nextBtn.classList.remove('hidden');
        }
        
        function setStatusClass(element, isCorrect) {
            if (isCorrect) {
                element.classList.add('correct');
            } else {
                element.classList.add('incorrect');
            }
        }

        function updateScoreDisplay() {
            scoreEl.innerText = `Score: ${score}`;
        }
        
        function showResults() {
            clearInterval(timer);
            quizScreen.classList.add('hidden');
            endScreen.classList.remove('hidden');
            finalScoreEl.innerText = `You scored ${score} out of ${quizData.length}!`;
        }