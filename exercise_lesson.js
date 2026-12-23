const exerciseTypes = {
  change_word: {
    getAnswer: (item, input) => item.answers[Number(input.dataset.answerIndex)],
    inputSelector: ".change-word-input",
    render: renderChangeWordExercise
  },
  change_sentence: {
    getAnswer: (item) => item.answer_sentence,
    inputSelector: ".change-sentence-input",
    render: renderChangeSentenceExercise
  }
};

function normalized(value) {
  return value.trim().toLocaleLowerCase("el-GR").normalize("NFC");
}

function renderExerciseHeader(currentExercise) {
  const series = document.getElementById("exercise_series");
  series.textContent = currentExercise.series;
  document.getElementById("exercise_title").textContent = currentExercise.title;
  document.title = `${currentExercise.series} - ${currentExercise.title}`;

  const instructions = document.getElementById("exercise_instructions");
  const instructionLabel = document.createElement("strong");
  instructionLabel.textContent = "Οδηγία: ";
  instructions.append(instructionLabel, currentExercise.instructions);

  const instructionsEnglish = document.getElementById("exercise_instructions_en");
  if (currentExercise.instructions_en) {
    instructionsEnglish.textContent = `(${currentExercise.instructions_en})`;
    instructionsEnglish.hidden = false;
  }
}

function renderChangeWordExercise(currentExercise) {
  document.body.classList.add("change-word-page");
  renderExerciseHeader(currentExercise);

  const list = document.getElementById("exercise_bullets");
  list.className = "change-word-list";
  currentExercise.bullets.forEach((item, index) => {
    validateChangeWordItem(item, index);

    const listItem = document.createElement("li");
    listItem.className = "change-word-item";
    const sentence = document.createElement("span");
    const placeholderPattern = /\$(\d+)/g;
    let cursor = 0;
    let placeholder;

    while ((placeholder = placeholderPattern.exec(item.sentence)) !== null) {
      const answerIndex = Number(placeholder[1]) - 1;
      sentence.append(item.sentence.slice(cursor, placeholder.index));

      if (index === 0) {
        const example = document.createElement("strong");
        example.className = "example-answer";
        example.textContent = item.answers[answerIndex];
        sentence.append(example);
      } else {
        const input = document.createElement("input");
        input.className = "change-word-input";
        input.type = "text";
        input.lang = "el";
        input.autocomplete = "off";
        input.autocapitalize = "none";
        input.dataset.bulletIndex = index;
        input.dataset.answerIndex = answerIndex;
        input.setAttribute("aria-label", `Answer ${index + 1}.${answerIndex + 1}`);
        sentence.append(input);
      }

      cursor = placeholderPattern.lastIndex;
    }

    sentence.append(item.sentence.slice(cursor));
    listItem.append(sentence);

    const givenWords = document.createElement("span");
    givenWords.className = "given-words";
    givenWords.textContent = `(${item.given_words.join(", ")})`;
    listItem.append(givenWords);

    if (index === 0) {
      const exampleLabel = document.createElement("span");
      exampleLabel.className = "example-label";
      exampleLabel.textContent = "Παράδειγμα";
      listItem.append(exampleLabel);
    } else {
      const itemResult = document.createElement("span");
      itemResult.className = "item-result";
      itemResult.setAttribute("aria-live", "polite");
      listItem.append(itemResult);
    }

    list.append(listItem);
  });

  const firstInput = list.querySelector("input");
  if (firstInput) firstInput.focus();
}

function validateChangeWordItem(item, itemIndex) {
  if (!Array.isArray(item.given_words) || !Array.isArray(item.answers)) {
    throw new Error(`Invalid change_word arrays in bullet ${itemIndex + 1}`);
  }

  const placeholderNumbers = [...item.sentence.matchAll(/\$(\d+)/g)]
    .map((match) => Number(match[1]))
    .sort((first, second) => first - second);
  const placeholdersAreSequential = placeholderNumbers.length === item.answers.length
    && placeholderNumbers.every((number, index) => number === index + 1);

  if (!placeholdersAreSequential) {
    throw new Error(`Invalid change_word placeholders in bullet ${itemIndex + 1}`);
  }
}

function renderChangeSentenceExercise(currentExercise) {
  document.body.classList.add("change-sentence-page");
  renderExerciseHeader(currentExercise);

  const list = document.getElementById("exercise_bullets");
  list.className = "change-sentence-list";
  currentExercise.bullets.forEach((item, index) => {
    const listItem = document.createElement("li");
    listItem.className = "change-sentence-item";

    const originalSentence = document.createElement("p");
    originalSentence.className = "original-sentence";
    originalSentence.textContent = item.original_sentence;
    listItem.append(originalSentence);

    if (index === 0) {
      const exampleSentence = document.createElement("p");
      exampleSentence.className = "example-sentence";
      exampleSentence.textContent = item.answer_sentence;
      listItem.append(exampleSentence);

      const exampleLabel = document.createElement("span");
      exampleLabel.className = "example-label";
      exampleLabel.textContent = "Παράδειγμα";
      listItem.append(exampleLabel);
    } else {
      const input = document.createElement("input");
      input.className = "change-sentence-input";
      input.type = "text";
      input.lang = "el";
      input.autocomplete = "off";
      input.autocapitalize = "none";
      input.dataset.bulletIndex = index;
      input.setAttribute("aria-label", `Plural sentence ${index + 1}`);
      listItem.append(input);

      const itemResult = document.createElement("span");
      itemResult.className = "item-result";
      itemResult.setAttribute("aria-live", "polite");
      listItem.append(itemResult);
    }

    list.append(listItem);
  });

  const firstInput = list.querySelector("input");
  if (firstInput) firstInput.focus();
}

const activeExerciseType = exerciseTypes[exercise.type];

function check() {
  const inputs = document.querySelectorAll(activeExerciseType.inputSelector);
  let correctCount = 0;

  inputs.forEach((input) => {
    const item = exercise.bullets[Number(input.dataset.bulletIndex)];
    const correctAnswer = activeExerciseType.getAnswer(item, input);
    const isCorrect = normalized(input.value) === normalized(correctAnswer);

    input.classList.toggle("correct-answer", isCorrect);
    input.classList.toggle("wrong-answer", !isCorrect);
    if (isCorrect) correctCount += 1;
  });

  const answeredItems = new Set(Array.from(inputs, (input) => input.closest("li")));
  answeredItems.forEach((listItem) => {
    const itemInputs = listItem.querySelectorAll(activeExerciseType.inputSelector);
    const itemIsCorrect = Array.from(itemInputs).every((input) => input.classList.contains("correct-answer"));
    const itemResult = listItem.querySelector(".item-result");
    itemResult.textContent = itemIsCorrect ? "Correct" : "Try again";
    itemResult.className = `item-result ${itemIsCorrect ? "correct" : "wrong"}`;
  });

  const result = document.getElementById("result_or_correct_answer");
  const allCorrect = correctCount === inputs.length;
  result.textContent = allCorrect ? "CORRECT" : `${correctCount} of ${inputs.length} correct`;
  result.className = allCorrect ? "correct" : "wrong";
}

function showCorrect() {
  document.querySelectorAll(activeExerciseType.inputSelector).forEach((input) => {
    const item = exercise.bullets[Number(input.dataset.bulletIndex)];
    const itemResult = input.closest("li").querySelector(".item-result");

    input.value = activeExerciseType.getAnswer(item, input);
    input.classList.add("correct-answer");
    input.classList.remove("wrong-answer");
    itemResult.textContent = "Correct answer";
    itemResult.className = "item-result correct";
  });

  const result = document.getElementById("result_or_correct_answer");
  result.textContent = "Correct answers shown";
  result.className = "correct";
}

if (!activeExerciseType) {
  throw new Error(`Unsupported exercise type: ${exercise.type}`);
}

activeExerciseType.render(exercise);

document.querySelectorAll(activeExerciseType.inputSelector).forEach((input) => {
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") check();
  });
});
