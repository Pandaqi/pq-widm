(() => {
  // ns-hugo-imp:C:\Users\Tiamo\Documents\Design\Misc\widm-2025\website\assets\room-lock.ts
  var createInput = (params2) => {
    const inp = document.createElement("input");
    inp.type = "text";
    inp.placeholder = params2.placeholder ?? "";
    inp.dataset.correct = params2.correct;
    return inp;
  };
  var isInputCorrect = (node) => {
    const inputNodes = Array.from(node.getElementsByTagName("input"));
    for (const node2 of inputNodes) {
      const value = node2.value.trim().toLowerCase();
      const correct = (node2.dataset.correct ?? "").trim().toLowerCase();
      if (value != correct) {
        return false;
      }
    }
    return true;
  };
  var clearAllInputs = (node) => {
    const inputNodes = Array.from(node.getElementsByTagName("input"));
    for (const node2 of inputNodes) {
      node2.value = "";
    }
  };
  var clearScreenWithMessage = (node, msg) => {
    node.innerHTML = "";
    const h1 = document.createElement("h1");
    node.appendChild(h1);
    h1.innerHTML = msg;
  };
  var createRoomLock = (params2) => {
    const cont = document.createElement("div");
    cont.classList.add("room-lock-container");
    document.body.appendChild(cont);
    window.onbeforeunload = () => {
      return "Weet je zeker dat je de pagina wil verlaten?";
    };
    const h1 = document.createElement("h1");
    cont.appendChild(h1);
    h1.innerHTML = params2.heading ?? "Code";
    const instruc = document.createElement("p");
    cont.appendChild(instruc);
    instruc.innerHTML = params2.instruction ?? "Voer het antwoord op elke vraag in, op volgorde, en druk op de knop.";
    let codes = params2.codes ?? {};
    if (params2.singleInput) {
      const sep = params2.singleInputSeparator ?? "";
      const fullKey = Object.keys(codes).join("");
      const fullCorrectString = Object.values(codes).map((x) => x.correct).join(sep);
      const fullCode = { correct: fullCorrectString };
      codes = { [fullKey]: fullCode };
    }
    const inputContainer = document.createElement("div");
    cont.appendChild(inputContainer);
    inputContainer.classList.add("code-input-container");
    for (const [key, data] of Object.entries(codes)) {
      const div = document.createElement("div");
      inputContainer.appendChild(div);
      div.dataset.codeId = key;
      div.appendChild(createInput(data));
      if (params2.revealInputConstraints) {
        const span = document.createElement("div");
        div.appendChild(span);
        span.classList.add("code-input-remark");
        span.innerHTML = `(Verwacht ${data.correct.length} tekens.)`;
      }
    }
    const fb = document.createElement("p");
    cont.appendChild(fb);
    fb.innerHTML = "";
    const btn = document.createElement("button");
    cont.appendChild(btn);
    btn.innerHTML = params2.buttonLabel ?? "Verstuur";
    const maxTries = params2.maxTries ?? 0;
    const maxTriesEnabled = maxTries != 0;
    let numTries = 0;
    const submitCallback = () => {
      const isCorrect = isInputCorrect(inputContainer);
      if (!isCorrect) {
        let str = "Sorry, dat is niet juist. Probeer opnieuw.";
        clearAllInputs(inputContainer);
        numTries++;
        if (maxTriesEnabled) {
          str += ` (Je hebt ${numTries + 1} / ${maxTries} pogingen verbruikt.)`;
          if (numTries >= maxTries) {
            clearScreenWithMessage(cont, "Gefaald!");
          }
        }
        fb.innerHTML = str;
      }
      if (isCorrect) {
        clearScreenWithMessage(cont, params2.unlockMessage ?? "Gefeliciteerd, je bent ontsnapt!");
      }
    };
    btn.addEventListener("click", submitCallback);
    return cont;
  };

  // <stdin>
  var params = {
    heading: "Kamer 1 (Code)",
    codes: {
      vraag1: { placeholder: "... vraag 1 ...", correct: "@TODO" },
      vraag2: { placeholder: "... vraag 2 ...", correct: "@TODO" }
    },
    revealInputConstraints: true
  };
  createRoomLock(params);
})();
