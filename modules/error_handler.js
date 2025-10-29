
//-----------------------------------------------------------
import { showMessage } from "./msg_handler.js";

export function errorHandler(error) {

    if (error && (error.status === 401 || error.status === 403)) {
        showMessage("You can only modify products you created.", "error");
        console.warn("Auth/ownership error", error);
        return;
    }

    const message = error && (error.msg || error.message) ? error.msg || error.message : "Something went wrong. Please try again.";
    showMessage(message, "error");
    console.error("Something went wrong:", error);

}

//-----------------------------------------------------------

// add more functions below for handling errors when needed