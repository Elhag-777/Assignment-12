// dom selection
const difficultyOptions = document.getElementById("difficultyOptions");
const questionsNumber = document.getElementById("questionsNumber");
const typeOptions = document.getElementById("typeOptions");
const categoryMenu = document.getElementById("categoryMenu");
const startQuiz = document.getElementById("startQuiz");
const quizOptions = document.getElementById("quizOptions");
let questionsArray = [];
let quiz1 = {};
// console.log(difficultyOptions);
// console.log(questionsNumber);
// console.log(typeOptions);
// console.log(categoryMenu);

//https://opentdb.com/api.php?amount=10&category=24&difficulty=hard&type=multiple
async function createQuiz() {
  const values = {
    category: categoryMenu.value,
    difficulty: difficultyOptions.value,
    questionsNumber: questionsNumber.value,
    type: typeOptions.value,
  };

  quiz1 = new Quiz(values); //instiantiation a new quz obj from quiz class

  await quiz1.getQuestions();
  //   extra validation
  if (questionsArray && questionsArray.length > 0) {
    quiz1.hideForm();
    let firstQuestion = new Questions(0);
    console.log(firstQuestion);
    firstQuestion.displayQuestion();
  } else {
    alert("could not load quiz questions");
  }
}

class Quiz {
  //   constructor(values) {
  //     this.score = 0;
  //     this.questionsNumber = values.questionsNumber;
  //     this.category =values.category;
  //     this.difficulty = values.difficulty;
  //     this.type = values.type;
  //   }
  baseUrl = "https://opentdb.com/api.php?";
  constructor({ questionsNumber, category, difficulty, type }) {
    this.score = 0;
    this.questionsNumber = questionsNumber;
    this.category = category;
    this.difficulty = difficulty;
    this.type = type;
  }
  async getQuestions() {
    try {
      // let res = await fetch(
      //   `https://opentdb.com/api.php?amount=${this.questionsNumber}&category=${this.category}&difficulty=${this.difficulty}&type=${this.type}`,
      // );
      const params = new URLSearchParams();
      params.append("amount", this.questionsNumber);
      params.append("category", this.category);
      params.append("difficulty", this.difficulty);
      params.append("type", this.type);
      let res = await fetch(`${this.baseUrl}${params}`);
      if (res.ok == false) {
        throw new Error("http Error " + res.status);
      }
      let data = await res.json();
      if (Number(data.response_code) === 0) {
        // console.log("reviced data" , data);
        questionsArray = data.results;
        console.log(questionsArray);
      }
    } catch (error) {
      console.log("fetch failed" + error);
    }
  }
  hideForm() {
    quizOptions.classList.toggle("d-none", "d-flex");
  }
  showResult(){
    document.querySelector("#questionsContainer").innerHTML = `
    <div class="card p-4 text-center">
            <h3>🎉 Congratulations!</h3>
            <p>Your score is:</p>
            <span class="badge bg-warning fs-4 mb-5">
               ${this.score} / ${questionsArray.length}
            </span>
        
            <button id="restartQuizBtn" class="btn btn-primary px-4 py-2">
                🔄 Try Again
            </button>
        </div>
    `;
    document.getElementById("restartQuizBtn").addEventListener('click', function () {
        window.location.reload();
    });
  }
  updateQuizScore(){
    document.getElementById("quizScore").innerHTML = this.score;
  }
}
class Questions {
  constructor(index) {
    // this.index = 0;
    this.index = index;
    this.difficulty = questionsArray[index].difficulty;
    this.category = questionsArray[index].category;
    this.type = questionsArray[index].type;
    this.question = questionsArray[index].question;
    this.correct_answer = questionsArray[index].correct_answer;
    this.answers = [
      questionsArray[index].correct_answer,
      ...questionsArray[index].incorrect_answers,
    ].sort();
    // spread opertors / flat method
    // console.log(this.answers);
  }

  displayQuestion() {
    let questionsContainer = document.getElementById("questionsContainer");

    questionsContainer.innerHTML = `
    
      <div class="card p-4">
            <div class="card-title d-flex justify-content-between align-items-center">
                <p class="mb-0">${this.question}</p>
            </div>
            <div class="d-flex flex-wrap gap-1 my-2 justify-content-center">
             
                <span class="badge bg-primary">Question ${this.index + 1} of ${questionsArray.length}</span>
        
              
                <span class="badge bg-info text-dark">${this.category}</span>
        
              
                <span class="badge bg-success">${this.difficulty}</span>
        
            
                <span class="badge bg-secondary">${this.type}</span>
            </div>
            <div class="card-body">
                <ul class="list-unstyled row g-2">
                    ${this.handleAllAnswers()}
                </ul>
            </div>
            <div class="card-footer">
                Score: <span class="badge bg-warning text-dark" id="quizScore">${quiz1.score}</span>
            </div>
        </div>
    `;
    // console.log(this.isCorrectedAnswer());
    this.isCorrectedAnswer();
  }
  handleAllAnswers() {
    let oneAnswer = this.answers.map(
      (answer) => `   <li class="col-6 mb-2">
                    <button class="btn btn-dark w-100 answer">${answer}</button>
                </li>`,
    );
    // console.log(oneAnswer.join(""));
    return oneAnswer.join("");
  }
  //   answer correct wala wrong
  isCorrectedAnswer() {
    let answerFlag = false;
    document.querySelectorAll(".answer").forEach((button) => {
      button.addEventListener("click",  (e) => {
        console.log(this);
        
        // console.log(e.target.innerText);
        if (answerFlag) return;
        answerFlag = true;
        if (e.target.innerText === this.correct_answer) {
          e.target.classList.replace("btn-dark", "btn-success");
          e.target.classList.add("animate__animated", "animate__shakeY");
          quiz1.score++;
          quiz1.updateQuizScore();
        } else {
          e.target.classList.replace("btn-dark", "btn-danger");
          e.target.classList.add("animate__animated", "animate__shakeX");
          //corected
          document.querySelectorAll(".answer").forEach((btn) => {
            console.log(btn);
            
            if (btn.innerText === this.correct_answer) {
              btn.classList.replace("btn-dark", "btn-success");
            }
          });
        }
        setTimeout(()=>{
            if(this.index + 1 < questionsArray.length){
                let nextQuestion = new Questions(this.index + 1);
             nextQuestion.displayQuestion();
            }else{
                quiz1.showResult();
            }
        },1000)
      });
    });
  }
}

startQuiz.addEventListener("click", function () {
  // console.log('hello');
  createQuiz();
});
