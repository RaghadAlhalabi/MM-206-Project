
//fetch wrapper function ----------------------------------
export async function sendRequest(url, cfg) {

    try {

        const response = await fetch(url, cfg);
        let data = null;

        try {
            data = await response.json();
        } catch (parseError) {
            // keep data as null if body is empty or not JSON
        }

        if (!response.ok) {
            const err = new Error(data && data.msg ? data.msg : `HTTP ${response.status}`);
            err.status = response.status;
            err.payload = data;
            throw err;
        }
        
        return Promise.resolve(data);

    } catch (error) {
        
        return Promise.reject(error);
    }

}

// --------------------------------------------------------
export function createBasicAuthString(username, password) {
    let combinedStr = username + ":" + password;
    let b64Str = btoa(combinedStr);
    return "basic " + b64Str; // API expects lowercase prefix
}

//----------------------------------------------------------
export function sanitizeString(str) {
    if (!str) {
        return;
    }
    str = str.replace(/[^a-zA-Z0-9 .,_-]/g, "");
    return str.trim(); // Trim leading/trailing whitespace
}

//-----------------------------------------------------------
// more utility-functions here if needed...