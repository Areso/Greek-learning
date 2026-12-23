//«Μπορείτε να το επαναλάβετε αργά, παρακαλώ;
let current_card = 0
// optional filter by label, e.g. verbs_to_learn.html?tag=maria
const tagFilter = new URLSearchParams(window.location.search).get("tag");
if (tagFilter) {
  cards = cards.filter(card => (card.labels || []).includes(tagFilter));
}
personas = [
  "Εγώ",
  "Εσύ",
  "Αυτός/αυτή/αυτό(m/f/it)",
  "Εμείς",
  "Εσείς(formal/plural)",
  "Αυτοί/Αυτές/Αυτά",
]
// impersonal verbs take no "he/she/it": show nothing if there is only one form,
// otherwise just singular/plural (must stay one word, practice splits by spaces)
function personLabel(card, forms, pos) {
  if (!(card.labels || []).includes("impersonal")) {
    return personas[pos];
  }
  if (forms.filter(form => form !== null).length === 1) {
    return "";
  }
  return pos < 3 ? "(ενικός)" : "(πληθυντικός)";
}
function nextCard() {
  const lenCards = cards.length;
  const card_number_to_ask = Math.floor(Math.random() * lenCards);
  current_card = card_number_to_ask;
  console.log("card_number_to_ask", card_number_to_ask);
  const lenConstructs = cards[card_number_to_ask].constructions.length;
  const constrId = Math.floor(Math.random() * lenConstructs);
  console.log("constrId", constrId);
  const constrName = cards[card_number_to_ask].constructions[constrId];
  console.log("constrName", constrName);

  en_constrName = Object.keys(cards[card_number_to_ask].en_ex[constrId])[0]

  const lenExamples = cards[card_number_to_ask].en_ex[constrId][en_constrName].length;
  const exampledId = Math.floor(Math.random() * lenExamples);

  if (lesson_type === "memorize") {
    let theText = cards[card_number_to_ask].gr + "<br><br>";
    theText += cards[card_number_to_ask].en + "<br><br>";
    theText += cards[card_number_to_ask].gr_ex[constrId][constrName][exampledId] + "<br>";
    //en_constrName = Object.keys(cards[card_number_to_ask].en_ex[constrId])[0]
    //console.log(en_constrName)
    theText += cards[card_number_to_ask].en_ex[constrId][en_constrName][exampledId] + "<br><br>";

    conjPos = 0;


    if (cards[card_number_to_ask].hasOwnProperty("ctable")) {
      ctable = cards[card_number_to_ask].ctable;
      if (ctable.length == 0){
        lenConj = 0
      } else {
        lenConj = cards[card_number_to_ask].ctable[constrId][en_constrName].length;
      }
      if ("labels" in cards[card_number_to_ask]) {
        theText += cards[card_number_to_ask].labels + "<br><br>";
      } else {
        theText += "<br><br>";
      }   
      console.log(lenConj)
      if (lenConj !== 0) {
        while (conjPos < lenConj) {
          console.log("populate conj table")
          const form = cards[card_number_to_ask].ctable[constrId][en_constrName][conjPos];
          // impersonal verbs have null for the persons they don't use
          if (form !== null) {
            theText += personLabel(cards[card_number_to_ask], cards[card_number_to_ask].ctable[constrId][en_constrName], conjPos) + " " + form + "<br>";
          }
          conjPos += 1;
        }
      }
    }

    if (cards[card_number_to_ask].hasOwnProperty("atable")) {
      nLen = cards[card_number_to_ask].atable.length;
      if (nLen !== 0){
        while (conjPos < nLen) {
          console.log("populate conj table")

          a = Object.keys(cards[card_number_to_ask].atable[conjPos])
          v = cards[card_number_to_ask].atable[conjPos][a][0]
          theText += v + "<br>";
          conjPos += 1;
        }
      }
    }
    document.getElementById("div_question").innerHTML = theText;
  }
  if (lesson_type === "practice") {
    document.getElementById("answer_text_field").value = "";
    document.getElementById("result_or_correct_answer").innerHTML = "";
    lenConj = cards[card_number_to_ask].ctable[constrId][en_constrName].length;
    if (lenConj === 0) {
      console.log("next card, this one is not conjugated")
      nextCard();
    }
    if (lenConj !== 0) {
      // impersonal verbs have null for the persons they don't use
      const usedPersons = [0, 1, 2, 3, 4, 5].filter(i => cards[card_number_to_ask].ctable[constrId][en_constrName][i]);
      conjPos = usedPersons[Math.floor(Math.random() * usedPersons.length)];
    }
    conjugated        = cards[card_number_to_ask].ctable[constrId][en_constrName][conjPos];
    personText        = personLabel(cards[card_number_to_ask], cards[card_number_to_ask].ctable[constrId][en_constrName], conjPos);
    question          = personText + " " + conjugated + " <br>";
    // first we have pronoun, then verb, then everything else
    correctAnswer     = question.split(' ')[1] 
    replaceParticiple = false;
    // perfect tenses: ask for the verb, not for the auxiliary έχω/είχα
    const isPerfect = en_constrName === "παρακείμενος" || en_constrName === "υπερσυντέλικος";
    if (correctAnswer === "να" || correctAnswer === "θα" || isPerfect) {
      correctAnswer = question.split(' ')[2];
      replaceParticiple = true;
    }
    questionToAsk     = conjugated.split(' ');
    if (replaceParticiple) {
      questionToAsk[1]  = '----';
    } else {
      questionToAsk[0]  = '----';
    }
    engVerb           = " (" + cards[card_number_to_ask].en + ")";
    upd_questionToAsk = personText + " " + questionToAsk.join(' ') + engVerb + " [" + en_constrName + "]";
    htmlQuestion           = document.getElementById("div_question");
    htmlQuestion.innerHTML = upd_questionToAsk;
  }
}
function check() {
  userInput = document.getElementById("answer_text_field").value.trim().toLowerCase();
  correctAnswer = correctAnswer.toLowerCase();
  resDiv = document.getElementById("result_or_correct_answer");
  if (userInput !== correctAnswer) {
    resDiv.innerHTML = "INCORRECT";
  } else {
    resDiv.innerHTML = "CORRECT";
  }
}
function showCorrect() {
  resDiv = document.getElementById("result_or_correct_answer");
  correctAnswer = correctAnswer.toLowerCase();
  resDiv.innerHTML = correctAnswer;
}
nextCard();

if (lesson_type === "memorize") {
  mytimer = setInterval(nextCard, 30000);
}