import { createRoomLock } from "./room-lock";

const params = 
{
    heading: "Kamer 2 (Code)",
    codes:
    {
        vraag1: { placeholder: "... vraag 1 ...", correct: "2526" },
        vraag2: { placeholder: "... vraag 2 ...", correct: "50", remark: "Rond af op tiental." }
    },
    maxTries: 5,
    revealInputConstraints: true
}

createRoomLock(params);