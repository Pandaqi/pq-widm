export interface Code
{
    placeholder?: string,
    correct?: string,
    remark?: string,
}

export interface RoomLockParams
{
    heading?: string,
    singleInput?: boolean,
    singleInputSeparator?: string,
    revealInputConstraints?: boolean,
    instruction?: string,
    buttonLabel?: string,
    codes?: Record<string, Code>
    unlockMessage?: string,
    maxTries?: number,
}

export const createInput = (params:Code) =>
{
    const inp = document.createElement("input");
    inp.type = "text";
    inp.placeholder = params.placeholder ?? "";
    inp.dataset.correct = params.correct;
    return inp;
}

// No spaces around, no case issues, no spaces within
export const sanitizeString = (str:string) =>
{
    return str.trim().toLowerCase().replaceAll(" ", "");
}

export const isInputCorrect = (node:HTMLElement) =>
{
    const inputNodes = Array.from(node.getElementsByTagName("input")) as HTMLInputElement[];
    for(const node of inputNodes)
    {
        const value = sanitizeString(node.value);
        const correct = sanitizeString(node.dataset.correct ?? "");
        if(value != correct) { return false; }
    }
    return true;
}

export const clearAllInputs = (node:HTMLElement) =>
{
    const inputNodes = Array.from(node.getElementsByTagName("input")) as HTMLInputElement[];
    for(const node of inputNodes)
    {
        node.value = "";
    }
}

export const clearScreenWithMessage = (node:HTMLElement, msg:string) =>
{
    node.innerHTML = "";
    const h1 = document.createElement("h1");
    node.appendChild(h1);
    h1.innerHTML = msg;
}

export const createRoomLock = (params:RoomLockParams) =>
{
    const cont = document.createElement("div");
    cont.classList.add("room-lock-container")
    document.body.appendChild(cont);

    // basic protections against cheating
    window.onbeforeunload = () => { return "Weet je zeker dat je de pagina wil verlaten?"; }

    // heading and instruction
    const h1 = document.createElement("h1");
    cont.appendChild(h1);
    h1.innerHTML = params.heading ?? "Code";

    const maxTries = params.maxTries ?? 0;
    const maxTriesEnabled = maxTries != 0;

    const instruc = document.createElement("p");
    cont.appendChild(instruc);
    instruc.innerHTML = params.instruction ?? "Voer het antwoord op elke vraag in en druk op de knop.";
    if(maxTriesEnabled) { instruc.innerHTML += ` Je hebt maximaal <b>${maxTries} pogingen</b>.`; }

    // on single input, simply combine it all and replace codes with the single one
    let codes = params.codes ?? {};
    if(params.singleInput)
    {
        const sep = params.singleInputSeparator ?? "";
        const fullKey = Object.keys(codes).join("");
        const fullCorrectString = Object.values(codes).map((x) => x.correct).join(sep);
        const fullCode : Code = { correct: fullCorrectString }
        codes = { [fullKey]: fullCode }
    }

    // place all codes
    const inputContainer = document.createElement("div");
    cont.appendChild(inputContainer);
    inputContainer.classList.add("code-input-container");
    for(const [key,data] of Object.entries(codes))
    {
        const div = document.createElement("div");
        inputContainer.appendChild(div);
        div.dataset.codeId = key;
        div.appendChild(createInput(data));

        let remarks = [];
        if(params.revealInputConstraints) { remarks.push(`Verwacht ${data.correct.length} tekens.`); }
        if(data.remark) { remarks.push(data.remark); }

        if(remarks.length > 0)
        {
            const span = document.createElement("div");
            div.appendChild(span);
            span.classList.add("code-input-remark");
            span.innerHTML = remarks.join(" | ");
        }
    }

    // feedback message
    const fb = document.createElement("p");
    cont.appendChild(fb);
    fb.innerHTML = "";

    // place submit button
    const btn = document.createElement("button");
    cont.appendChild(btn);
    btn.innerHTML = params.buttonLabel ?? "Verstuur";

    
    let numTries = 0;
    const submitCallback = () => 
    {
        const isCorrect = isInputCorrect(inputContainer);

        // wrong answers get feedback message
        if(!isCorrect) 
        {
            let str = "Sorry, dat is niet juist. Probeer opnieuw.";
            clearAllInputs(inputContainer);
            numTries++;
            if(maxTriesEnabled)
            {
                str += ` (Je hebt ${numTries} / ${maxTries} pogingen verbruikt.)`

                // track number of attempts (if necessary)          
                if(numTries >= maxTries) 
                { 
                    clearScreenWithMessage(cont, "Gefaald! Al je pogingen zijn op.");
                }
            }
            fb.innerHTML = str;
        }

        // correct answers trigger next screen
        if(isCorrect)
        {
            clearScreenWithMessage(cont, params.unlockMessage ?? "Gefeliciteerd, je bent ontsnapt!");
        }
    }
    btn.addEventListener("click", submitCallback);

    return cont;
}