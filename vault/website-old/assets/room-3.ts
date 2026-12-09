import { createRoomLock } from "./room-lock";

const params = 
{
    heading: "Kamer 3 (Code)",
    codes:
    {
        vraag1: { placeholder: "... vraag 1 ...", correct: "houmevast" },
        vraag2: { placeholder: "... vraag 2 ...", correct: "chocoladefabriek" }
    },
    maxTries: 5,
    revealInputConstraints: true
}

createRoomLock(params);