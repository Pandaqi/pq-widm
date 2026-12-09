import { createRoomLock } from "./room-lock";

const params = 
{
    heading: "Kamer 1 (Code)",
    codes:
    {
        vraag1: { placeholder: "... vraag 1 ...", correct: "pastmoldaar" },
        vraag2: { placeholder: "... vraag 2 ...", correct: "3" }
    },
    maxTries: 2,
    revealInputConstraints: true
}

createRoomLock(params);