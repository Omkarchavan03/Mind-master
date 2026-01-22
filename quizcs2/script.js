let currentQuestionIndex = 0;
let score = 0;
let timerInterval;
let timeLeft = 30;
let questions = [];
const maxQuestions = 10; // Set the quiz to 10 questions for now
let highScore = localStorage.getItem('highScore') || 0; // Store high score in localStorage

document.addEventListener('DOMContentLoaded', () => {
    if (highScore > 0) {
        document.getElementById('high-score').innerText = `High Score: ${highScore}`;
    }
});

// Start the quiz
function startQuiz() {
    const category = document.getElementById("quiz-category").value;
    document.getElementById("quiz-page").style.display = "block";
    document.querySelector(".hero").style.display = "none";
    fetchQuestions(category);
    startTimer();
}

// Fetch quiz questions
function fetchQuestions(category) {
    const apiURL = `https://opentdb.com/api.php?amount=${maxQuestions}&category=${category}&type=multiple`;
    
    fetch(apiURL)
        .then(response => response.json())
        .then(data => {
            if (data.response_code === 0) {
                questions = data.results;
                renderQuestion(questions[currentQuestionIndex]);
                document.getElementById("quiz-title").textContent = `${category} Quiz`;
                updateProgress();
            } else {
                alert("Failed to fetch quiz questions. Please try again later.");
            }
        })
        .catch(error => {
            console.error("Error fetching questions:", error);
            alert("An error occurred. Please try again later.");
        });
}

// Render question
function renderQuestion(questionData) {
    const questionContainer = document.getElementById("question-container");
    questionContainer.innerHTML = `
        <p>${questionData.question}</p>
        ${[...questionData.incorrect_answers, questionData.correct_answer].sort(() => Math.random() - 0.5)
            .map(option => `
            <label>
                <input type="radio" name="question" value="${option}">
                ${option}
            </label>
        `).join('')}
    `;
    
    // Reset the timer to 30s each time a new question is rendered
    timeLeft = 30;
    document.getElementById("timer").textContent = `Time Left: 30s`;

    // Show the Previous button if it's not the first question
    document.getElementById("previous-question").style.display = currentQuestionIndex > 0 ? "inline-block" : "none";
}

// Update progress (Question # out of total)
function updateProgress() {
    document.getElementById("progress").textContent = `Question ${currentQuestionIndex + 1} out of ${maxQuestions}`;
}

// Start the 30 seconds timer
function startTimer() {
    const timerDisplay = document.getElementById("timer");
    timerInterval = setInterval(() => {
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            nextQuestion();  // Move to the next question automatically
        } else {
            timerDisplay.textContent = `Time Left: ${timeLeft--}s`;
        }
    }, 1000);
}

// Move to the next question
function nextQuestion() {
    const selectedAnswer = document.querySelector('input[name="question"]:checked');
    if (selectedAnswer) {
        const correctAnswer = questions[currentQuestionIndex].correct_answer;
        if (selectedAnswer.value === correctAnswer) {
            score++;
        }
    }

    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        renderQuestion(questions[currentQuestionIndex]);
        updateProgress();
    } else {
        calculateScore();
    }
}

// Move to the previous question
function previousQuestion() {
    currentQuestionIndex--;
    renderQuestion(questions[currentQuestionIndex]);
    updateProgress();
}

// Calculate final score
function calculateScore() {
    document.getElementById("quiz-page").style.display = "none";
    document.getElementById("score-section").style.display = "block";
    const finalScoreElement = document.getElementById("final-score");
    finalScoreElement.textContent = `You scored ${score} out of ${maxQuestions}.`;

    // Save high score if it's the best score
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('highScore', highScore); // Store in localStorage
    }
}

// Restart the quiz
function restartQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    document.getElementById("score-section").style.display = "none";
    document.querySelector(".hero").style.display = "block";
    document.getElementById("high-score").innerText = `High Score: ${highScore}`;
}
